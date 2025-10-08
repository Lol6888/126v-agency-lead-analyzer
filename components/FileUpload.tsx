import React, { useState, useCallback, ChangeEvent } from 'react';
import { read, utils } from 'xlsx';
import { UploadIcon } from './icons/UploadIcon.tsx';
import { Business } from '../types.ts';
import { useLanguage } from '../hooks/useLanguage.ts';

interface FileUploadProps {
  onFileUpload: (businesses: Business[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload }) => {
  const [error, setError] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const { t } = useLanguage();

  const processFile = useCallback((file: File) => {
    setError(null);
    if (!file.name.endsWith('.xlsx')) {
      setError(t('invalidFileType'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = event.target?.result;
        const workbook = read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        const dataRows: any[][] = utils.sheet_to_json(worksheet, { header: 1 });

        if (dataRows.length < 2) {
            setError(t('fileEmpty'));
            return;
        }
        
        const headers: string[] = dataRows[0].map(h => String(h || '').trim());
        const rows = dataRows.slice(1);

        const findIndex = (possibleNames: string[]): number => {
            for (const name of possibleNames) {
                const normalizedName = name.toLowerCase().replace(/\s/g, '');
                const index = headers.findIndex(h => h.toLowerCase().replace(/\s/g, '') === normalizedName);
                if (index !== -1) return index;
            }
            return -1;
        };

        const headerMap = {
            businessName: findIndex(['businessname', 'business name']),
            ownerName: findIndex(['ownername', 'owner name']),
            phone: findIndex(['phone', 'sdt', 'so dien thoai']),
            industry: findIndex(['industry', 'linh vuc', 'nganh nghe']),
            address: findIndex(['address', 'dia chi']),
            website: findIndex(['website', 'web']),
            facebook: findIndex(['facebook', 'fb']),
            instagram: findIndex(['instagram', 'ig']),
            linkedin: findIndex(['linkedin']),
            otherMentions: findIndex(['othermentions', 'other mentions', 'khac']),
        };

        if (headerMap.businessName === -1) {
            setError(t('missingBusinessNameColumn'));
            return;
        }

        const parsedBusinesses: Business[] = rows.filter(row => row.length > 0 && row[headerMap.businessName]).map((row, index) => ({
          id: `${Date.now()}-${index}`,
          businessName: String(row[headerMap.businessName] || 'Unnamed Business'),
          ownerName: headerMap.ownerName !== -1 ? String(row[headerMap.ownerName] || '') : undefined,
          phone: headerMap.phone !== -1 ? String(row[headerMap.phone] || '') : undefined,
          industry: headerMap.industry !== -1 ? String(row[headerMap.industry] || '') : undefined,
          address: headerMap.address !== -1 ? String(row[headerMap.address] || '') : undefined,
          onlinePresence: {
            website: headerMap.website !== -1 ? String(row[headerMap.website] || '') : undefined,
            facebook: headerMap.facebook !== -1 ? String(row[headerMap.facebook] || '') : undefined,
            instagram: headerMap.instagram !== -1 ? String(row[headerMap.instagram] || '') : undefined,
            linkedin: headerMap.linkedin !== -1 ? String(row[headerMap.linkedin] || '') : undefined,
            otherMentions: headerMap.otherMentions !== -1 ? String(row[headerMap.otherMentions] || '') : undefined,
          },
          status: 'idle',
        }));
        
        onFileUpload(parsedBusinesses);

      } catch (e) {
        console.error(e);
        setError(t('errorParsingFile'));
      }
    };
    reader.readAsArrayBuffer(file);
  }, [onFileUpload, t]);


  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFileChange(e.target.files);
    e.target.value = '';
  };
  
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    handleFileChange(e.dataTransfer.files);
  };

  return (
    <label
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      htmlFor="file-upload"
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors block ${
        isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
      }`}
    >
      <input id="file-upload" type="file" className="hidden" onChange={onInputChange} accept=".xlsx, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" />
      <div className="flex flex-col items-center justify-center">
        <UploadIcon className="w-12 h-12 text-gray-400" />
        {isDragActive ? (
          <p className="mt-2 text-gray-600">{t('dropFileHere')}</p>
        ) : (
          <p className="mt-2 text-gray-600">{t('dragAndDrop')}</p>
        )}
      </div>
      {error && <p className="text-red-500 mt-2 text-sm">{error}</p>}
    </label>
  );
};

export default FileUpload;