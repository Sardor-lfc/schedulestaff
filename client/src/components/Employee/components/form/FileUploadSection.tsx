import React from 'react';
import { Upload } from 'lucide-react';

interface FileUploadSectionProps {
  selectedFile: File | null;
  dragActive: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDrag: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
}

export const FileUploadSection: React.FC<FileUploadSectionProps> = ({
  selectedFile,
  dragActive,
  onFileChange,
  onDrag,
  onDrop
}) => {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">
        Profile Picture
      </label>
      <div
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-all ${
          dragActive
            ? 'border-gray-900 bg-gray-50'
            : 'border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300'
        }`}
        onDragEnter={onDrag}
        onDragLeave={onDrag}
        onDragOver={onDrag}
        onDrop={onDrop}
      >
        <input
          type="file"
          onChange={onFileChange}
          accept="image/*"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="space-y-3">
          <Upload className="w-8 h-8 mx-auto text-gray-400" />
          <div>
            <p className="text-gray-700 font-medium">
              {selectedFile ? selectedFile.name : 'Drop image here or click to browse'}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              JPG, PNG, GIF up to 5MB
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};