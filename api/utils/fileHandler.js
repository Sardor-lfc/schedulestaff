const fs = require('fs');
const path = require('path');

class FileHandler {
  // Process uploaded file
  static processUploadedFile(file) {
    if (!file) return null;

    const { originalname, path: filePath } = file;
    const parts = originalname.split('.');
    const ext = parts[parts.length - 1];
    const newPath = `${filePath}.${ext}`;

    fs.renameSync(filePath, newPath);
    return newPath;
  }

  // Delete file if it exists
  static deleteFile(filePath) {
    if (filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
        return true;
      } catch (error) {
        console.error('Error deleting file:', error);
        return false;
      }
    }
    return false;
  }

  // Get file extension
  static getFileExtension(filename) {
    return path.extname(filename).toLowerCase();
  }

  // Validate file type
  static validateFileType(filename, allowedTypes = ['.jpg', '.jpeg', '.png', '.gif']) {
    const ext = this.getFileExtension(filename);
    return allowedTypes.includes(ext);
  }

  // Generate unique filename
  static generateUniqueFilename(originalname) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    const ext = this.getFileExtension(originalname);
    return `${timestamp}_${random}${ext}`;
  }
}

module.exports = FileHandler;