import React, { useState } from 'react';
import { Plus, FileText } from 'lucide-react';
import { Button } from '../../../ui/button';
import { EmployeeDocument } from '../../../../types/employee';
import AddDocumentForm from './AddDocumentForm';
import DocumentCard from './DocumentCard';

interface DocumentManagerProps {
  documents: EmployeeDocument[];
  onDocumentsChange: (documents: EmployeeDocument[]) => void;
  readOnly?: boolean;
}

const emptyDocument: Partial<EmployeeDocument> = {
  name: '',
  type: 'Other',
  uploadDate: new Date()
};

export const DocumentManager: React.FC<DocumentManagerProps> = ({
  documents,
  onDocumentsChange,
  readOnly = false
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [newDocument, setNewDocument] = useState<Partial<EmployeeDocument>>({ ...emptyDocument });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setNewDocument(prev => ({ ...prev, name: prev.name || file.name }));
  };

  const handleAddDocument = () => {
    if (!newDocument.name || !newDocument.type || !selectedFile) return;

    const document: EmployeeDocument = {
      _id: Date.now().toString(),
      name: newDocument.name,
      type: newDocument.type as EmployeeDocument['type'],
      url: URL.createObjectURL(selectedFile),
      uploadDate: new Date(newDocument.uploadDate!),
      expiryDate: newDocument.expiryDate ? new Date(newDocument.expiryDate) : undefined
    };

    onDocumentsChange([...documents, document]);
    resetForm();
  };

  const resetForm = () => {
    setNewDocument({ ...emptyDocument });
    setSelectedFile(null);
    setIsAdding(false);
  };

  const handleRemoveDocument = (docId: string) => {
    onDocumentsChange(documents.filter(d => d._id !== docId));
  };

  const handleDownload = (doc: EmployeeDocument) => {
    const link = document.createElement('a');
    link.href = doc.url;
    link.download = doc.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <FileText className="w-5 h-5 mr-2" />
          Documents & Files
        </h3>
        {!readOnly && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsAdding(true)}
            disabled={isAdding}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Document
          </Button>
        )}
      </div>

      {isAdding && (
        <AddDocumentForm
          newDocument={newDocument}
          selectedFile={selectedFile}
          onChange={setNewDocument}
          onFileChange={handleFileChange}
          onCancel={resetForm}
          onSubmit={handleAddDocument}
        />
      )}

      <div className="space-y-3">
        {documents.map((doc) => (
          <DocumentCard
            key={doc._id}
            document={doc}
            readOnly={readOnly}
            onDownload={() => handleDownload(doc)}
            onRemove={() => handleRemoveDocument(doc._id!)}
          />
        ))}
        {documents.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <FileText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p>No documents uploaded yet</p>
          </div>
        )}
      </div>
    </div>
  );
};
