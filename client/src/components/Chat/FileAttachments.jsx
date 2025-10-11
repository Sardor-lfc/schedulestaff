import React from 'react';
import { motion } from 'framer-motion';
import { X, File, FileText, Image as ImageIcon } from 'lucide-react';

// Returns the appropriate icon based on file type
const getFileIcon = (fileName) => {
  if (!fileName) return File;
  const extension = fileName.split('.').pop().toLowerCase();
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'].includes(extension)) return ImageIcon;
  if (['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'].includes(extension)) return FileText;
  return File;
};

// Converts file size in bytes to readable format
const formatFileSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

// Shows list of attached files before sending
const FileAttachments = ({ files, handleFileChange, addFileInput, removeFile }) => {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{
        opacity: files.length > 0 ? 1 : 0,
        height: files.length > 0 ? 'auto' : 0
      }}
      className="overflow-hidden"
    >
      {files.length > 0 && (
        <div className="px-6 py-3 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 flex-wrap">
            {files.map((file, index) => {
              const FileIcon = getFileIcon(file?.name);

              return (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-white dark:bg-gray-700 rounded-lg px-3 py-2 border border-gray-200 dark:border-gray-600"
                >
                  <FileIcon className="w-4 h-4 text-blue-600" />
                  <span className="text-xs text-gray-700 dark:text-gray-300 max-w-[100px] truncate">
                    {file ? file.name : 'No file'}
                  </span>
                  {file && file.size && (
                    <span className="text-xs text-gray-400">
                      {formatFileSize(file.size)}
                    </span>
                  )}
                  <button
                    onClick={() => removeFile(index)}
                    className="p-0.5 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
                  >
                    <X className="w-3 h-3 text-gray-500" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default FileAttachments;
