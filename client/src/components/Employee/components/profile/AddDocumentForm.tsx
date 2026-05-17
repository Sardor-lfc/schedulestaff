import React from 'react';
import { Upload } from 'lucide-react';
import { Button } from '../../../ui/button';
import { EmployeeDocument } from '../../../../types/employee';

interface Props {
  newDocument: Partial<EmployeeDocument>;
  selectedFile: File | null;
  onChange: (doc: Partial<EmployeeDocument>) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

const AddDocumentForm = ({ newDocument, selectedFile, onChange, onFileChange, onCancel, onSubmit }: Props) => {
  return (
    <div className="bg-gray-50 p-4 rounded-lg border">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Document Name</label>
          <input
            type="text"
            value={newDocument.name || ''}
            onChange={(e) => onChange({ ...newDocument, name: e.target.value })}
            placeholder="Document name or title"
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
          <select
            value={newDocument.type}
            onChange={(e) => onChange({ ...newDocument, type: e.target.value as EmployeeDocument['type'] })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
          >
            <option value="Contract">Contract</option>
            <option value="ID Copy">ID Copy</option>
            <option value="Resume">Resume</option>
            <option value="Certificate">Certificate</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Upload Date</label>
          <input
            type="date"
            value={newDocument.uploadDate ? new Date(newDocument.uploadDate).toISOString().split('T')[0] : ''}
            onChange={(e) => onChange({ ...newDocument, uploadDate: new Date(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date (Optional)</label>
          <input
            type="date"
            value={newDocument.expiryDate ? new Date(newDocument.expiryDate).toISOString().split('T')[0] : ''}
            onChange={(e) => onChange({
              ...newDocument,
              expiryDate: e.target.value ? new Date(e.target.value) : undefined
            })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">File Upload</label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
            <div className="space-y-1 text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <div className="flex text-sm text-gray-600">
                <label className="relative cursor-pointer bg-white rounded-md font-medium text-gray-900 hover:text-gray-700">
                  <span>Upload a file</span>
                  <input
                    type="file"
                    onChange={onFileChange}
                    className="sr-only"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
                  />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500">PDF, DOC, DOCX, JPG, PNG up to 10MB</p>
              {selectedFile && (
                <p className="text-sm text-gray-900 font-medium">Selected: {selectedFile.name}</p>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button size="sm" onClick={onSubmit} disabled={!newDocument.name || !selectedFile}>
          Add Document
        </Button>
      </div>
    </div>
  );
};

export default AddDocumentForm;
