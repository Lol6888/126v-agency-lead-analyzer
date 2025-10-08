import React, { useState, useEffect } from 'react';
import { Business, OnlinePresence } from '../types.ts';
import { SparklesIcon } from './icons/SparklesIcon.tsx';
import Loader from './Loader.tsx';
import { useLanguage } from '../hooks/useLanguage.ts';

interface BusinessDetailProps {
  business: Business;
  onAnalyze: (id: string) => void;
  onUpdateBusiness: (business: Business) => void;
}

const BusinessDetail: React.FC<BusinessDetailProps> = ({ business, onAnalyze, onUpdateBusiness }) => {
  const [formData, setFormData] = useState<Business>(business);
  const { t } = useLanguage();

  // This effect now correctly syncs the form state only when a *different*
  // business is selected (by checking its ID), not on every parent re-render.
  useEffect(() => {
    setFormData(business);
  }, [business.id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Update the nested onlinePresence object correctly
    setFormData(prev => ({
      ...prev,
      onlinePresence: {
        ...prev.onlinePresence,
        [name]: value,
      }
    }));
  };

  const handleSave = () => {
    onUpdateBusiness(formData);
  };

  const renderAnalysisSection = () => {
    switch (business.status) {
      case 'idle':
        return (
          <button
            onClick={() => onAnalyze(business.id)}
            className="mt-4 inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <SparklesIcon className="mr-2 -ml-1 h-5 w-5" />
            {t('analyzePotential')}
          </button>
        );
      case 'analyzing':
        return (
          <div className="mt-4 flex items-center text-gray-600">
            <Loader />
            <span className="ml-2">{t('analyzing')}</span>
          </div>
        );
      case 'analyzed':
        return (
          <>
            <div className="mt-6">
              <h4 className="font-semibold text-gray-800 text-lg">{t('keyWeaknesses')}</h4>
              <ul className="list-disc list-inside mt-2 space-y-1 text-gray-700">
                {business.weaknesses?.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
            <div className="mt-6">
              <h4 className="font-semibold text-gray-800 text-lg">{t('strategicActionPlan')}</h4>
              <ul className="list-disc list-inside mt-2 space-y-1 text-gray-700">
                {business.actionPlan?.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          </>
        );
      case 'error':
        return <p className="text-red-500 mt-4">{t('analysisError')}</p>;
    }
  };

  const renderOnlinePresence = () => {
    const fields: (keyof OnlinePresence)[] = ['website', 'facebook', 'instagram', 'linkedin', 'otherMentions'];
    const labels: Record<keyof OnlinePresence, string> = {
      website: t('website'),
      facebook: t('facebook'),
      instagram: t('instagram'),
      linkedin: t('linkedin'),
      otherMentions: t('other'),
    };
    return fields.map(field => (
      <div key={field}>
        <label className="block text-sm font-medium text-gray-700">{labels[field]}</label>
        <input
            type="text"
            name={field}
            value={formData.onlinePresence?.[field] || ''}
            onChange={handleInputChange}
            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900"
        />
      </div>
    ));
  }

  return (
    <div className="bg-white p-6 md:p-8 rounded-lg shadow-md">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-1">{business.businessName}</h2>
          <p className="text-md text-gray-500">{business.industry}</p>
        </div>
      </div>
      <div className="mt-6 border-t pt-6">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-800">{t('onlinePresence')}</h3>
            <button onClick={handleSave} className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                {t('save')}
            </button>
        </div>
        <div className="space-y-4">
          {renderOnlinePresence()}
        </div>
      </div>
      <div className="mt-6 border-t pt-6">
        <h3 className="text-xl font-semibold text-gray-800">{t('strategicAnalysis')}</h3>
        {renderAnalysisSection()}
      </div>
    </div>
  );
};

export default BusinessDetail;