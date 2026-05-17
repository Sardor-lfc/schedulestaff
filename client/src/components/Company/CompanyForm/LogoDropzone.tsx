import React, { useState } from 'react';
import { Upload, ImageIcon, CheckCircle, X } from 'lucide-react';

interface Props {
  previewUrl: string | null;
  onFilesSelected: (files: FileList) => void;
  errorMessage?: string;
}

const LogoDropzone = ({ previewUrl, onFilesSelected, errorMessage }: Props) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) onFilesSelected(e.target.files);
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
        <Upload className="w-4 h-4 text-gray-400" />
        Company Logo
      </label>
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
          dragActive
            ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 scale-[1.02]'
            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          onChange={handleChange}
          accept="image/*"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />

        {previewUrl ? (
          <div className="space-y-4 animate-in fade-in-50 duration-300">
            <div className="relative inline-block">
              <img
                src={previewUrl}
                alt="Preview"
                className="w-24 h-24 object-cover rounded-xl mx-auto border-2 border-gray-200 shadow-sm"
              />
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-600 rounded-full flex items-center justify-center shadow-md">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-sm font-medium text-green-600 dark:text-green-400">
              Logo uploaded successfully!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
              <ImageIcon className="w-8 h-8 text-gray-400" />
            </div>
            <div>
              <p className="text-base font-medium text-gray-700 dark:text-gray-300">
                Drop your logo here or click to browse
              </p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                Supports: JPG, PNG, GIF (Max 10MB)
              </p>
            </div>
          </div>
        )}
      </div>
      {errorMessage && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <X className="w-3 h-3" />
          {errorMessage}
        </p>
      )}
    </div>
  );
};

export default LogoDropzone;
