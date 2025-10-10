import React, { useState, useCallback, useEffect } from 'react';
import type { TrackedChange, ItemListItem, ConnectionConfig, Workflow, ArticleMetadata, ArticlePropertiesUpdate, PromotionData } from './types';
import { copyeditText, adjustReadingGrade, calculateReadingGrade, editorInChiefReview, setApiKey, setModel } from './services/geminiService';
import { listItems, getArticle, updateArticle, updateArticleContent, createArticle, checkServerHealth } from './services/notionService';
import { getErrorMessage } from './utils/error_utils';
import Header from './components/Header';
import EditorPanel from './components/EditorPanel';
import ResultsPanel from './components/ResultsPanel';
import ItemSelector from './components/ItemSelector';
import ReadabilityPanel from './components/ReadabilityPanel';
import ConfigMenu from './components/ConfigMenu';
import EditorInChiefPanel from './components/EditorInChiefPanel';
import WorkflowSelector from './components/WorkflowSelector';
import IdeaEditor from './components/IdeaEditor';
import PromotionPanel from './components/PromotionPanel';
import BulkEditModal from './components/BulkEditModal';

type View = 'workflow_selection' | 'list' | 'editor';
type PublishingWorkflowStage = 'ap_style' | 'readability' | 'editor_in_chief';

const BackIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
    </svg>
);

const loadConfig = (): ConnectionConfig => {
  const savedConfig = localStorage.getItem('notionConfig');
  if (savedConfig) {
    try {
      const parsed = JSON.parse(savedConfig);
      return {
        proxyUrl: parsed.proxyUrl || 'http://localhost:3000',
        articlesSourceAlias: parsed.articlesSourceAlias || 'blog',
        ideasSourceAlias: parsed.ideasSourceAlias || 'ideas',
        geminiApiKey: parsed.geminiApiKey || '',
        geminiModel: parsed.geminiModel || 'gemini-1.5-pro-latest',
        openaiApiKey: parsed.openaiApiKey || '',
      };
    } catch (e) {
      console.error("Failed to parse config from localStorage", e);
    }
  }
  return {
    proxyUrl: 'http://localhost:3000',
    articlesSourceAlias: 'blog',
    ideasSourceAlias: 'ideas',
    geminiApiKey: '',
    geminiModel: 'gemini-1.5-pro-latest',
    openaiApiKey: '',
  };
};

const App: React.FC = () => {
  // App view state
  const [view, setView] = useState<View>('workflow_selection');
  const [currentWorkflow, setCurrentWorkflow] = useState<Workflow | null>(null);
  
  // Workflow stage state
  const [publishingStage, setPublishingStage] = useState<PublishingWorkflowStage>('ap_style');

  // Centralized configuration state
  const [config, setConfig] = useState<ConnectionConfig>(loadConfig);
  const [isConfigMenuOpen, setIsConfigMenuOpen] = useState<boolean>(false);
  const [isBulkEditModalOpen, setIsBulkEditModalOpen] = useState<boolean>(false);
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  // Item and editor state
  const [items, setItems] = useState<ItemListItem[]>([]);
  const [selectedItemIds, setSelectedItemIds] = useState<Set<string>>(new Set());
  const [currentItem, setCurrentItem] = useState<{ id: string; pageId: string; name: string } | null>(null);
  const [originalText, setOriginalText] = useState<string>('');
  const [articleMetadata, setArticleMetadata] = useState<ArticleMetadata | null>(null);
  const [ideaPromotionData, setIdeaPromotionData] = useState<PromotionData | null>(null);
  const [trackedChanges, setTrackedChanges] = useState<TrackedChange[] | null>(null);
  const [finalText, setFinalText] = useState<string | null>(null);
  const [targetAudience, setTargetAudience] = useState<string>('');
  const [goal, setGoal] = useState<string>('');
  
  // Workflow text state
  const [textForReadability, setTextForReadability] = useState<string>('');
  const [textForEIC, setTextForEIC] = useState<string>('');
  
  // Readability state
  const [targetReadingGrade, setTargetReadingGrade] = useState<string>('8th Grade');
  const [initialReadingGrade, setInitialReadingGrade] = useState<string | null>(null);
  const [isCalculatingInitialGrade, setIsCalculatingInitialGrade] = useState<boolean>(false);
  const [finalReadingGrade, setFinalReadingGrade] = useState<string | null>(null);
  const [isCalculatingGrade, setIsCalculatingGrade] = useState<boolean>(false);

  // Status state
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isFetchingMetadata, setIsFetchingMetadata] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasAttemptedFetch, setHasAttemptedFetch] = useState<boolean>(false);

  useEffect(() => {
    if (config.geminiApiKey) {
      setApiKey(config.geminiApiKey);
    }
    if (config.geminiModel) {
      setModel(config.geminiModel);
    }
  }, [config.geminiApiKey, config.geminiModel]);

  useEffect(() => {
    const savedWorkflow = localStorage.getItem('selectedWorkflow') as Workflow | null;
    if (savedWorkflow) {
      setCurrentWorkflow(savedWorkflow);
      setView('list');
    }
  }, []);

  useEffect(() => {
    const performHealthCheck = async () => {
      setServerStatus('checking');
      const isOnline = await checkServerHealth(config.proxyUrl);
      setServerStatus(isOnline ? 'online' : 'offline');
    };
    performHealthCheck();
  }, [config.proxyUrl]);

  const handleConfigChange = (field: keyof ConnectionConfig, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
    setHasAttemptedFetch(false);
    setItems([]);
    setSelectedItemIds(new Set());
    setError(null);
  };

  const handleSaveConfig = useCallback(() => {
    try {
      localStorage.setItem('notionConfig', JSON.stringify(config));
      return true;
    } catch (e) {
      console.error("Failed to save config to localStorage", e);
      setError("Could not save settings to your browser's local storage.");
      return false;
    }
  }, [config]);

  const resetEditorState = () => {
    setOriginalText('');
    setArticleMetadata(null);
    setIdeaPromotionData(null);
    setTrackedChanges(null);
    setFinalText(null);
    setCurrentItem(null);
    setError(null);
    setPublishingStage('ap_style');
    setTextForReadability('');
    setTextForEIC('');
    setTargetReadingGrade('8th Grade');
    setFinalReadingGrade(null);
    setInitialReadingGrade(null);
    setIsCalculatingInitialGrade(false);
    setTargetAudience('');
    setGoal('');
  };

  const handleSelectWorkflow = (workflow: Workflow) => {
    localStorage.setItem('selectedWorkflow', workflow);
    setCurrentWorkflow(workflow);
    setView('list');
  };

  const handleFetchItems = useCallback(async () => {
    setHasAttemptedFetch(true);
    let sourceAlias: string;
    let filter: object | undefined;

    if (currentWorkflow === 'publishing') {
        sourceAlias = config.articlesSourceAlias;
        filter = { statusEquals: 'In Review' };
        if (!config.proxyUrl.trim() || !sourceAlias.trim()) {
            setError("Publishing workflow settings are incomplete. Please configure Proxy URL and Articles Source Alias in the settings menu.");
            return;
        }
    } else if (currentWorkflow === 'idea_editing') {
        sourceAlias = config.ideasSourceAlias;
        filter = { statusEquals: 'Imported' };
        if (!config.proxyUrl.trim() || !sourceAlias.trim()) {
            setError("Idea workflow settings are incomplete. Please configure Proxy URL and Ideas Source Alias in the settings menu.");
            return;
        }
    } else if (currentWorkflow === 'promotion') {
        sourceAlias = config.ideasSourceAlias;
        filter = { statusEquals: 'Reviewed' };
        if (!config.proxyUrl.trim() || !sourceAlias.trim()) {
            setError("Promotion workflow settings are incomplete. Please configure Proxy URL and Ideas Source Alias in the settings menu.");
            return;
        }
    } else {
        setError("No workflow selected.");
        return;
    }

    setIsLoading(true);
    setError(null);
    setItems([]);
    setSelectedItemIds(new Set());
    try {
      const fetchedItems = await listItems(sourceAlias, config.proxyUrl, filter);
      setItems(fetchedItems);
    } catch (e) {
      console.error(e);
      setError(getErrorMessage(e));
    } finally {
      setIsLoading(false);
    }
  }, [config, currentWorkflow]);

  // Auto-fetch items when server is confirmed online
  useEffect(() => {
    if (serverStatus === 'online' && currentWorkflow && view === 'list' && !hasAttemptedFetch && !isLoading) {
      handleFetchItems();
    }
  }, [serverStatus, currentWorkflow, view, hasAttemptedFetch, isLoading, handleFetchItems]);


  const handleSelectItem = useCallback(async (item: ItemListItem) => {
    setIsLoading(true);
    setError(null);
    resetEditorState();

    const sourceAlias = currentWorkflow === 'publishing' ? config.articlesSourceAlias : config.ideasSourceAlias;

    if (currentWorkflow === 'idea_editing' && item.status === 'Idea') {
        try {
            await updateArticle(sourceAlias, item.pageId, { status: 'Editing' }, config.proxyUrl);
        } catch(e) {
            console.error("Failed to update idea status to 'Editing'", e);
            setError(`Failed to update idea status: ${getErrorMessage(e)}`);
            setIsLoading(false);
            return;
        }
    }

    try {
        setIsFetchingMetadata(true);
        const articleData = await getArticle(sourceAlias, item.pageId, config.proxyUrl);
        setOriginalText(articleData.content || '');

        if (currentWorkflow === 'publishing') {
            setArticleMetadata({
                slug: articleData.slug || '',
                title: articleData.title || '',
                dateAdded: articleData.dateAdded || '',
                description: articleData.description || '',
                focusArea: articleData.focusArea || '',
                contentType: articleData.contentType || '',
            });
        } else if (currentWorkflow === 'idea_editing' || currentWorkflow === 'promotion') {
            setIdeaPromotionData({
                quoteBlock: articleData.quoteBlock || '',
                jtbd: articleData.jtbd || '',
                priority: articleData.priority || '',
            });
        }
        setCurrentItem(item);
        setView('editor');
    } catch (e) {
        console.error(e);
        setError(getErrorMessage(e));
        setView('list');
    } finally {
        setIsLoading(false);
        setIsFetchingMetadata(false);
    }
  }, [config.proxyUrl, currentWorkflow, config.articlesSourceAlias, config.ideasSourceAlias]);

  const handleEdit = useCallback(async () => {
    if (!originalText.trim()) return;
    setIsLoading(true);
    setError(null);
    setTrackedChanges(null);
    setFinalText(null);
    try {
      const result = await copyeditText(originalText, targetAudience, goal);
      setTrackedChanges(
        result.editorialChanges.map((change, index) => ({ ...change, id: index, status: 'accepted' }))
      );
      setFinalText(result.finalText);
    } catch (e) {
      console.error(e);
      setError(getErrorMessage(e));
    } finally {
      setIsLoading(false);
    }
  }, [originalText, targetAudience, goal]);

  const handleProceedToReadability = useCallback(async () => {
    if (!finalText) return;
    setIsCalculatingInitialGrade(true);
    setInitialReadingGrade(null);
    setPublishingStage('readability');
    setTextForReadability(finalText);
    setTrackedChanges(null);
    setFinalText(null);
    setError(null);
    try {
      const grade = await calculateReadingGrade(finalText);
      setInitialReadingGrade(grade);
    } catch (e) {
      console.error("Failed to calculate initial reading grade:", e);
      setInitialReadingGrade("Error");
    } finally {
      setIsCalculatingInitialGrade(false);
    }
  }, [finalText]);

  const handleAdjustReadability = useCallback(async () => {
    if (!textForReadability) return;
    setIsLoading(true);
    setError(null);
    setTrackedChanges(null);
    setFinalText(null);
    setFinalReadingGrade(null);
    try {
      const result = await adjustReadingGrade(textForReadability, targetReadingGrade);
      setTrackedChanges(
        result.editorialChanges.map((change, index) => ({ ...change, id: index, status: 'accepted' }))
      );
      setFinalText(result.finalText);
    } catch (e) {
      console.error(e);
      setError(getErrorMessage(e));
    } finally {
      setIsLoading(false);
    }
  }, [textForReadability, targetReadingGrade]);
  
  const handleProceedToEIC = useCallback(() => {
    if (!finalText) return;
    setPublishingStage('editor_in_chief');
    setTextForEIC(finalText);
    setTrackedChanges(null);
    setFinalText(null);
    setError(null);
    setFinalReadingGrade(null); 
  }, [finalText]);

  const handleEICReview = useCallback(async () => {
    if (!textForEIC) return;
    setIsLoading(true);
    setError(null);
    setTrackedChanges(null);
    setFinalText(null);
    try {
        const result = await editorInChiefReview(textForEIC, targetAudience, goal);
        setTrackedChanges(
            result.editorialChanges.map((change, index) => ({ ...change, id: index, status: 'accepted' }))
        );
        setFinalText(result.finalText);
    } catch (e) {
        console.error(e);
        setError(getErrorMessage(e));
    } finally {
      setIsLoading(false);
    }
  }, [textForEIC, targetAudience, goal]);

  useEffect(() => {
    if (publishingStage === 'readability' && finalText && !isLoading) {
      const getGrade = async () => {
        setIsCalculatingGrade(true);
        try {
          const grade = await calculateReadingGrade(finalText);
          setFinalReadingGrade(grade);
        } catch (e) {
          console.error("Failed to calculate reading grade:", e);
          setFinalReadingGrade(null);
        } finally {
          setIsCalculatingGrade(false);
        }
      };
      getGrade();
    }
  }, [finalText, publishingStage, isLoading]);

  const handleBackToList = useCallback(() => {
    resetEditorState();
    setView('list');
  }, []);

  const handleBackToWorkflowSelection = useCallback(() => {
    localStorage.removeItem('selectedWorkflow');
    setCurrentWorkflow(null);
    setView('workflow_selection');
    setItems([]);
    setSelectedItemIds(new Set());
    setError(null);
    setHasAttemptedFetch(false);
  }, []);

  const handlePublishArticle = useCallback(async () => {
    if (!finalText || !currentItem || !articleMetadata) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const propertiesToUpdate: ArticlePropertiesUpdate = {
        ...articleMetadata,
        status: 'Approved',
        published: true,
        publishedDate: new Date().toISOString().split('T')[0], // YYYY-MM-DD
      };

      // Update properties and content separately
      await Promise.all([
        updateArticle(config.articlesSourceAlias, currentItem.pageId, propertiesToUpdate, config.proxyUrl),
        updateArticleContent(currentItem.pageId, finalText, config.proxyUrl)
      ]);

      localStorage.removeItem(`autosave-metadata-${currentItem.id}`);

      alert(`Successfully published "${currentItem.name}" to Notion!`);
      handleBackToList();
    } catch (e) {
      console.error(e);
      setError(getErrorMessage(e));
    } finally {
      setIsSubmitting(false);
    }
  }, [finalText, currentItem, articleMetadata, config.proxyUrl, config.articlesSourceAlias, handleBackToList]);

  const handleSaveIdea = useCallback(async (newContent: string) => {
    if (!currentItem) return;
    setIsSubmitting(true);
    setError(null);
    try {
        await updateArticleContent(currentItem.pageId, newContent, config.proxyUrl);
        alert(`Saved changes to "${currentItem.name}".`);
    } catch (e) {
        console.error('Error saving idea:', e);
        setError(getErrorMessage(e));
    } finally {
        setIsSubmitting(false);
    }
  }, [currentItem, config.proxyUrl]);

  const handlePromoteIdea = useCallback(async () => {
    if (!currentItem || !ideaPromotionData) return;
    if (!ideaPromotionData.quoteBlock || !ideaPromotionData.jtbd || !ideaPromotionData.priority) {
      setError("All promotion fields are required.");
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const newArticleData = {
        title: currentItem.name,
        ...ideaPromotionData,
      };
      await createArticle(config.articlesSourceAlias, newArticleData, config.proxyUrl);

      await updateArticle(config.ideasSourceAlias, currentItem.pageId, { status: 'Promoted' }, config.proxyUrl);

      alert(`Successfully promoted "${currentItem.name}" to a new article!`);
      handleBackToList();
    } catch (e) {
      console.error("Promotion failed:", e);
      setError(getErrorMessage(e));
    } finally {
      setIsSubmitting(false);
    }
  }, [currentItem, ideaPromotionData, config, handleBackToList]);
  
  const handleBulkUpdateProperties = useCallback(async (updates: ArticlePropertiesUpdate) => {
    if (selectedItemIds.size === 0) return;

    setIsSubmitting(true);
    setError(null);

    const sourceAlias = currentWorkflow === 'publishing' ? config.articlesSourceAlias : config.ideasSourceAlias;

    // Map selected item IDs to pageIds
    const selectedItems = items.filter(item => selectedItemIds.has(item.id));
    const promises = selectedItems.map(item =>
      updateArticle(sourceAlias, item.pageId, updates, config.proxyUrl)
    );

    try {
      const results = await Promise.allSettled(promises);
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.length - successful;
      
      let alertMessage = `${successful} items updated successfully.`;
      if (failed > 0) {
        alertMessage += ` ${failed} items failed to update. Check the console for details.`;
        results.forEach(result => {
          if (result.status === 'rejected') {
            console.error('Bulk update error:', result.reason);
          }
        });
      }
      alert(alertMessage);
      
      await handleFetchItems();

    } catch (e) {
      console.error("Unexpected error during bulk update:", e);
      setError(getErrorMessage(e));
    } finally {
      setIsSubmitting(false);
      setIsBulkEditModalOpen(false);
    }
  }, [selectedItemIds, items, config.proxyUrl, config.articlesSourceAlias, config.ideasSourceAlias, currentWorkflow, handleFetchItems]);

  const handleMetadataChange = useCallback((field: keyof ArticleMetadata, value: string) => {
    setArticleMetadata(prev => prev ? { ...prev, [field]: value } : null);
  }, []);

  const handlePromotionDataChange = useCallback((field: keyof PromotionData, value: string) => {
    setIdeaPromotionData(prev => prev ? { ...prev, [field]: value } as PromotionData : null);
  }, []);

  const handleToggleChange = useCallback((changeId: number, newStatus: 'accepted' | 'rejected') => {
    const change = trackedChanges?.find(c => c.id === changeId);
    if (!change || change.status === newStatus) return;

    setFinalText(currentFinalText => {
      if (currentFinalText === null) return null;
      const { originalPhrase, suggestedChange } = change;
      return newStatus === 'accepted'
        ? currentFinalText.replace(originalPhrase, suggestedChange)
        : currentFinalText.replace(suggestedChange, originalPhrase);
    });

    setTrackedChanges(prevChanges =>
      prevChanges ? prevChanges.map(c => c.id === changeId ? { ...c, status: newStatus } : c) : null
    );
  }, [trackedChanges]);

  
  const handleToggleItemSelection = useCallback((itemId: string) => {
    setSelectedItemIds(prev => {
      const newSet = new Set(prev);
      newSet.has(itemId) ? newSet.delete(itemId) : newSet.add(itemId);
      return newSet;
    });
  }, []);

  const handleToggleAllItemsSelection = useCallback((itemIds: string[]) => {
    setSelectedItemIds(prevSelected => {
      const allSelected = itemIds.length > 0 && itemIds.every(id => prevSelected.has(id));
      const newSet = new Set(prevSelected);
      allSelected ? itemIds.forEach(id => newSet.delete(id)) : itemIds.forEach(id => newSet.add(id));
      return newSet;
    });
  }, []);

  let originalTextForCounts = '';
  if (publishingStage === 'ap_style') {
      originalTextForCounts = originalText;
  } else if (publishingStage === 'readability') {
      originalTextForCounts = textForReadability;
  } else if (publishingStage === 'editor_in_chief') {
      originalTextForCounts = textForEIC;
  }

  const renderEditorContent = () => {
    if (!currentItem) {
      return <p>Error: No item selected. Please go back.</p>;
    }
    
    let backButtonText = 'Items';
    if (currentWorkflow === 'publishing') backButtonText = 'Articles';
    if (currentWorkflow === 'idea_editing' || currentWorkflow === 'promotion') backButtonText = 'Ideas';

    const backButton = (
      <div className="mb-6">
        <button
          onClick={handleBackToList}
          className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold py-2 px-4 rounded-md transition duration-200 ease-in-out text-sm"
          aria-label="Back to item list"
        >
          <BackIcon className="w-5 h-5" />
          <span>Back to {backButtonText}</span>
        </button>
      </div>
    );
    
    switch (currentWorkflow) {
      case 'publishing':
        return (
          <div>
            {backButton}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {publishingStage === 'ap_style' ? (
                  <EditorPanel
                    text={originalText}
                    setText={setOriginalText}
                    onEdit={handleEdit}
                    isLoading={isLoading}
                    targetAudience={targetAudience}
                    setTargetAudience={setTargetAudience}
                    goal={goal}
                    setGoal={setGoal}
                  />
                ) : publishingStage === 'readability' ? (
                  <ReadabilityPanel
                    text={textForReadability}
                    targetGrade={targetReadingGrade}
                    onTargetGradeChange={setTargetReadingGrade}
                    onAdjust={handleAdjustReadability}
                    isLoading={isLoading}
                    initialReadingGrade={initialReadingGrade}
                    isCalculatingInitialGrade={isCalculatingInitialGrade}
                  />
                ) : (
                  <EditorInChiefPanel
                    text={textForEIC}
                    targetAudience={targetAudience}
                    goal={goal}
                    onReview={handleEICReview}
                    isLoading={isLoading}
                  />
                )}
                <ResultsPanel
                  isLoading={isLoading}
                  isFetchingMetadata={isFetchingMetadata}
                  error={error}
                  changes={trackedChanges}
                  finalText={finalText}
                  originalTextForCounts={originalTextForCounts}
                  onToggleChange={handleToggleChange}
                  isSubmitting={isSubmitting}
                  workflowStage={publishingStage}
                  onProceedToReadability={handleProceedToReadability}
                  onProceedToEIC={handleProceedToEIC}
                  finalReadingGrade={finalReadingGrade}
                  isCalculatingGrade={isCalculatingGrade}
                  articleId={currentItem.id}
                  articleMetadata={articleMetadata}
                  onMetadataChange={handleMetadataChange}
                  onPublishArticle={handlePublishArticle}
                />
            </div>
          </div>
        );
      case 'idea_editing':
        return (
          <IdeaEditor
            title={currentItem.name}
            originalText={originalText}
            onSave={(newText: string) => handleSaveIdea(newText)}
            isSaving={isSubmitting}
            error={error}
          />
        );
      case 'promotion':
        return ideaPromotionData ? (
          <div>
            {backButton}
            <PromotionPanel
              title={currentItem.name}
              data={ideaPromotionData}
              onDataChange={handlePromotionDataChange}
              onPromote={handlePromoteIdea}
              isPromoting={isSubmitting}
              error={error}
            />
          </div>
        ) : <p>Error loading promotion data.</p>;
      default:
        return <p>Unknown workflow selected.</p>;
    }
  };

  const renderView = () => {
    switch(view) {
      case 'workflow_selection':
        return <WorkflowSelector onSelectWorkflow={handleSelectWorkflow} />;
      case 'list':
        return (
          <div>
            <div className="mb-6">
              <button
                onClick={handleBackToWorkflowSelection}
                className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold py-2 px-4 rounded-md transition duration-200 ease-in-out text-sm"
                aria-label="Back to workflow selection"
              >
                <BackIcon className="w-5 h-5" />
                <span>Change Workflow</span>
              </button>
            </div>
            <ItemSelector
              config={config}
              workflow={currentWorkflow}
              onFetchItems={handleFetchItems}
              items={items}
              onSelectItem={handleSelectItem}
              isLoading={isLoading}
              error={error}
              hasAttemptedFetch={hasAttemptedFetch}
              selectedItemIds={selectedItemIds}
              onToggleItemSelection={handleToggleItemSelection}
              onToggleAllItems={handleToggleAllItemsSelection}
              onOpenBulkEdit={() => setIsBulkEditModalOpen(true)}
            />
          </div>
        );
      case 'editor':
        return renderEditorContent();
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 font-sans">
      <Header
        onOpenConfigMenu={() => setIsConfigMenuOpen(true)}
        workflow={currentWorkflow}
        serverStatus={serverStatus}
        onBack={view === 'editor' && currentItem ? handleBackToList : undefined}
        backButtonText={
          currentWorkflow === 'publishing' ? 'Back to Articles' :
          (currentWorkflow === 'idea_editing' || currentWorkflow === 'promotion') ? 'Back to Ideas' :
          'Back'
        }
        currentItemTitle={view === 'editor' && currentItem ? currentItem.name : undefined}
      />
      <ConfigMenu
        isOpen={isConfigMenuOpen}
        onClose={() => setIsConfigMenuOpen(false)}
        config={config}
        onConfigChange={handleConfigChange}
        onSaveConfig={handleSaveConfig}
      />
      <BulkEditModal
        isOpen={isBulkEditModalOpen}
        onClose={() => setIsBulkEditModalOpen(false)}
        onApply={handleBulkUpdateProperties}
        selectedItemCount={selectedItemIds.size}
        workflow={currentWorkflow}
        isApplying={isSubmitting}
      />
      <main className="container mx-auto px-4 py-8">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
