import React from 'react';
import { Calendar, AlertTriangle, Download, X } from 'lucide-react';
import { Button } from '../../../ui/button';
import { EmployeeDocument } from '../../../../types/employee';
import { getDocType, getExpiryStatus, formatDocumentDate } from './documentHelpers';

interface Props {
  document: EmployeeDocument;
  readOnly: boolean;
  onDownload: () => void;
  onRemove: () => void;
}

const DocumentCard = ({ document, readOnly, onDownload, onRemove }: Props) => {
  const docType = getDocType(document.type);
  const expiryStatus = getExpiryStatus(document.expiryDate);

  return (
    <div className="p-4 bg-white border border-gray-200 rounded-lg">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          <div className="text-2xl">{docType.icon}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <h4 className="font-medium text-gray-900 truncate">{document.name}</h4>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${docType.color}`}>
                {document.type}
              </span>
            </div>

            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2">
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>Uploaded: {formatDocumentDate(document.uploadDate)}</span>
              </div>
              {document.expiryDate && (
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>Expires: {formatDocumentDate(document.expiryDate)}</span>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {expiryStatus === 'expired' && (
                <div className="flex items-center px-2 py-1 text-xs font-medium text-red-800 bg-red-100 rounded-full">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Expired
                </div>
              )}
              {expiryStatus === 'expiring' && (
                <div className="flex items-center px-2 py-1 text-xs font-medium text-yellow-800 bg-yellow-100 rounded-full">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Expires Soon
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 ml-4">
          <Button
            size="sm"
            variant="ghost"
            onClick={onDownload}
            className="text-blue-600 hover:text-blue-700"
          >
            <Download className="w-4 h-4" />
          </Button>
          {!readOnly && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onRemove}
              className="text-red-600 hover:text-red-700"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentCard;
