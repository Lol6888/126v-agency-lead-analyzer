import React, { useState, useMemo, useCallback } from 'react';
import { Business, OnlinePresence } from './types.ts';
import FileUpload from './components/FileUpload.tsx';
import BusinessList from './components/BusinessList.tsx';
import BusinessDetail from './components/BusinessDetail.tsx';
import { analyzeBusiness } from './services/geminiService.ts';
import { useLanguage } from './hooks/useLanguage.ts';

const App: React.FC = () => {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
  const [isDataDirty, setIsDataDirty] = useState(false);
  const [filters, setFilters] = useState<Record<keyof OnlinePresence, boolean>>({
    website: false,
    facebook: false,
    instagram: false,
    linkedin: false,
    otherMentions: false,
  });
  const [industryFilter, setIndustryFilter] = useState<string>('');
  
  const { language, setLanguage, t } = useLanguage();

  const handleFileUpload = (parsedBusinesses: Business[]) => {
    setBusinesses(parsedBusinesses);
    setSelectedBusinessId(parsedBusinesses.length > 0 ? parsedBusinesses[0].id : null);
    setIsDataDirty(false); // Reset dirty state on new file upload
  };

  const handleAnalyze = async (businessId: string) => {
    const businessToAnalyze = businesses.find(b => b.id === businessId);
    if (!businessToAnalyze) return;

    setBusinesses(prev => prev.map(b => b.id === businessId ? { ...b, status: 'analyzing' } : b));

    try {
      const result = await analyzeBusiness(businessToAnalyze, language);
      setBusinesses(prev => prev.map(b => b.id === businessId ? { ...b, ...result, status: 'analyzed' } : b));
    } catch (error) {
      console.error("Analysis failed:", error);
      setBusinesses(prev => prev.map(b => b.id === businessId ? { ...b, status: 'error' } : b));
    }
  };
  
  const handleUpdateBusiness = useCallback((updatedBusiness: Business) => {
    setBusinesses(prev => prev.map(b => b.id === updatedBusiness.id ? updatedBusiness : b));
    setIsDataDirty(true);
  }, []);
  
  const handleFilterChange = (filterName: keyof OnlinePresence, isChecked: boolean) => {
    setFilters(prev => ({ ...prev, [filterName]: isChecked }));
  };

  const handleIndustryFilterChange = (industry: string) => {
    setIndustryFilter(industry);
  };

  const filteredBusinesses = useMemo(() => {
    const activeFilters = Object.entries(filters)
      .filter(([, isActive]) => isActive)
      .map(([key]) => key as keyof OnlinePresence);

    let result = businesses;

    if (activeFilters.length > 0) {
      result = result.filter(business => {
        return activeFilters.every(filter => {
          const value = business.onlinePresence[filter];
          return value && value.trim() !== '';
        });
      });
    }

    if (industryFilter) {
      result = result.filter(business => business.industry === industryFilter);
    }

    return result;
  }, [businesses, filters, industryFilter]);
  
  const selectedBusiness = useMemo(() => {
    return businesses.find(b => b.id === selectedBusinessId) || null
  }, [businesses, selectedBusinessId]);

  return (
    <div className="bg-slate-100 min-h-screen font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-slate-800">{t('appTitle')}</h1>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${language === 'en' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('vi')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${language === 'vi' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              >
                VI
              </button>
            </div>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {businesses.length === 0 ? (
          <div className="max-w-4xl mx-auto bg-white p-6 md:p-8 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-700 mb-4">{t('importTitle')}</h2>
            <p className="text-gray-600 mb-6">{t('importInstructions')}</p>
            <FileUpload onFileUpload={handleFileUpload} />
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 xl:col-span-3">
              <BusinessList
                businesses={filteredBusinesses}
                selectedBusinessId={selectedBusinessId}
                onSelectBusiness={setSelectedBusinessId}
                filters={filters}
                onFilterChange={handleFilterChange}
                isDataDirty={isDataDirty}
                allBusinesses={businesses}
                industryFilter={industryFilter}
                onIndustryFilterChange={handleIndustryFilterChange}
              />
            </div>
            <div className="lg:col-span-8 xl:col-span-9">
              {selectedBusiness ? (
                <BusinessDetail 
                  key={selectedBusiness.id}
                  business={selectedBusiness}
                  onAnalyze={handleAnalyze}
                  onUpdateBusiness={handleUpdateBusiness}
                />
              ) : (
                 <div className="bg-white p-8 rounded-lg shadow-md text-center h-full flex items-center justify-center">
                    <p className="text-slate-500">{t('noClientsMatchFilters')}</p>
                 </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;