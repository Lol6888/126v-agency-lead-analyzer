import React, { useMemo } from 'react';
import { utils, writeFile } from 'xlsx';
import { Business, OnlinePresence } from '../types.ts';
import { useLanguage } from '../hooks/useLanguage.ts';
import { DownloadIcon } from './icons/DownloadIcon.tsx';


interface BusinessListProps {
  businesses: Business[];
  allBusinesses: Business[]; // All businesses, unfiltered, for export and populating filters
  selectedBusinessId: string | null;
  isDataDirty: boolean;
  onSelectBusiness: (id: string) => void;
  filters: Record<keyof OnlinePresence, boolean>;
  onFilterChange: (filterName: keyof OnlinePresence, isChecked: boolean) => void;
  industryFilter: string;
  onIndustryFilterChange: (industry: string) => void;
}

const BusinessList: React.FC<BusinessListProps> = ({ businesses, allBusinesses, selectedBusinessId, onSelectBusiness, filters, onFilterChange, isDataDirty, industryFilter, onIndustryFilterChange }) => {
  const { t } = useLanguage();
  
  const filterOptions: { key: keyof OnlinePresence; label: string }[] = [
    { key: 'website', label: t('website') },
    { key: 'facebook', label: t('facebook') },
    { key: 'instagram', label: t('instagram') },
    { key: 'linkedin', label: t('linkedin') },
    { key: 'otherMentions', label: t('other') },
  ];

  const uniqueIndustries = useMemo(() => {
    const industries = new Set<string>();
    allBusinesses.forEach(b => {
        if (b.industry && b.industry.trim() !== '') {
            industries.add(b.industry.trim());
        }
    });
    return Array.from(industries).sort();
  }, [allBusinesses]);

  const handleExport = () => {
    const dataForSheet = allBusinesses.map(b => ({
      [t('headerBusinessName')]: b.businessName,
      [t('headerOwnerName')]: b.ownerName,
      [t('headerPhone')]: b.phone,
      [t('headerIndustry')]: b.industry,
      [t('headerAddress')]: b.address,
      [t('headerWebsite')]: b.onlinePresence.website,
      [t('headerFacebook')]: b.onlinePresence.facebook,
      [t('headerInstagram')]: b.onlinePresence.instagram,
      [t('headerLinkedIn')]: b.onlinePresence.linkedin,
      [t('headerOtherMentions')]: b.onlinePresence.otherMentions,
    }));

    const worksheet = utils.json_to_sheet(dataForSheet);
    const workbook = utils.book_new();
    utils.book_append_sheet(workbook, worksheet, 'Updated Clients');
    writeFile(workbook, 'updated_clients.xlsx');
  };

  return (
    <div className="bg-white rounded-lg shadow sticky top-24">
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold text-gray-800">{t('filterClients')}</h3>
        <div className="mt-4">
            <label htmlFor="industry-filter" className="block text-sm font-medium text-gray-700">{t('industry')}</label>
            <select
                id="industry-filter"
                name="industry-filter"
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                value={industryFilter}
                onChange={(e) => onIndustryFilterChange(e.target.value)}
            >
                <option value="">{t('allIndustries')}</option>
                {uniqueIndustries.map(industry => (
                    <option key={industry} value={industry}>{industry}</option>
                ))}
            </select>
        </div>
        <div className="space-y-2 mt-4">
            {filterOptions.map(({ key, label }) => (
                <label key={key} className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                    <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        checked={filters[key]}
                        onChange={(e) => onFilterChange(key, e.target.checked)}
                    />
                    <span>{label}</span>
                </label>
            ))}
        </div>
        {isDataDirty && (
          <div className="mt-4">
            <button 
              onClick={handleExport}
              className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <DownloadIcon className="mr-2 h-5 w-5"/>
              {t('downloadUpdatedFile')}
            </button>
          </div>
        )}
      </div>
      <div className="max-h-[calc(100vh-20rem)] overflow-y-auto">
        {businesses.length === 0 ? (
          <p className="p-4 text-gray-500 text-center">{t('noBusinessesMatchFilters')}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {businesses.map((business) => (
              <li key={business.id}>
                <button
                  onClick={() => onSelectBusiness(business.id)}
                  className={`w-full text-left p-4 transition-colors duration-150 ${
                    selectedBusinessId === business.id ? 'bg-blue-50' : 'hover:bg-gray-50'
                  }`}
                >
                  <h4 className="font-semibold text-gray-900 truncate">{business.businessName}</h4>
                  <p className="text-sm text-gray-600 truncate">{business.industry || t('noIndustrySpecified')}</p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default BusinessList;