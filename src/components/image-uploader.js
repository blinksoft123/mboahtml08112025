/**
 * Image Uploader Component
 * Reusable component for uploading images with preview
 */

export class ImageUploader {
  constructor(options = {}) {
    this.containerId = options.containerId;
    this.maxFiles = options.maxFiles || 5;
    this.accept = options.accept || 'image/jpeg,image/jpg,image/png,image/webp';
    this.maxSize = options.maxSize || 5 * 1024 * 1024; // 5MB
    this.onFilesSelected = options.onFilesSelected || (() => {});
    this.onRemove = options.onRemove || (() => {});
    this.multiple = options.multiple !== false;
    this.files = [];
    this.previews = [];
    
    this.init();
  }

  init() {
    const container = document.getElementById(this.containerId);
    if (!container) {
      console.error(`Container ${this.containerId} not found`);
      return;
    }

    container.innerHTML = this.getHTML();
    this.attachEventListeners();
  }

  getHTML() {
    return `
      <div class="image-uploader">
        <div class="upload-area" id="${this.containerId}-upload-area">
          <input 
            type="file" 
            id="${this.containerId}-input" 
            accept="${this.accept}"
            ${this.multiple ? 'multiple' : ''}
            style="display: none;"
          >
          <div class="upload-prompt">
            <span class="material-symbols-outlined" style="font-size: 48px; color: #006B50;">add_photo_alternate</span>
            <p class="text-lg font-medium text-gray-700 mt-2">Cliquez pour ajouter des images</p>
            <p class="text-sm text-gray-500">ou glissez-déposez ${this.multiple ? `(max ${this.maxFiles})` : ''}</p>
            <p class="text-xs text-gray-400 mt-1">JPG, PNG ou WebP (max 5MB)</p>
          </div>
        </div>
        <div class="previews-grid" id="${this.containerId}-previews"></div>
      </div>

      <style>
        .image-uploader {
          width: 100%;
        }

        .upload-area {
          border: 2px dashed #D1D5DB;
          border-radius: 12px;
          padding: 40px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s;
          background: #F9FAFB;
        }

        .upload-area:hover {
          border-color: #006B50;
          background: #F0FDF4;
        }

        .upload-area.drag-over {
          border-color: #006B50;
          background: #F0FDF4;
          transform: scale(1.02);
        }

        .previews-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 16px;
          margin-top: 20px;
        }

        .preview-item {
          position: relative;
          aspect-ratio: 1;
          border-radius: 8px;
          overflow: hidden;
          border: 2px solid #E5E7EB;
        }

        .preview-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .preview-remove {
          position: absolute;
          top: 8px;
          right: 8px;
          background: rgba(220, 38, 38, 0.9);
          color: white;
          border: none;
          border-radius: 50%;
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .preview-remove:hover {
          background: rgba(185, 28, 28, 1);
          transform: scale(1.1);
        }

        .upload-progress {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: #E5E7EB;
        }

        .upload-progress-bar {
          height: 100%;
          background: #006B50;
          transition: width 0.3s;
        }
      </style>
    `;
  }

  attachEventListeners() {
    const uploadArea = document.getElementById(`${this.containerId}-upload-area`);
    const fileInput = document.getElementById(`${this.containerId}-input`);

    // Click to upload
    uploadArea.addEventListener('click', () => fileInput.click());

    // File selection
    fileInput.addEventListener('change', (e) => this.handleFiles(e.target.files));

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('drag-over');
    });

    uploadArea.addEventListener('dragleave', () => {
      uploadArea.classList.remove('drag-over');
    });

    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('drag-over');
      this.handleFiles(e.dataTransfer.files);
    });
  }

  async handleFiles(fileList) {
    const newFiles = Array.from(fileList);
    
    // Check max files limit
    if (this.files.length + newFiles.length > this.maxFiles) {
      alert(`Maximum ${this.maxFiles} images autorisées`);
      return;
    }

    // Validate and add files
    for (const file of newFiles) {
      if (!this.accept.split(',').some(type => file.type.includes(type.replace('image/', '')))) {
        alert(`${file.name}: Format non supporté`);
        continue;
      }

      if (file.size > this.maxSize) {
        alert(`${file.name}: Fichier trop volumineux (max 5MB)`);
        continue;
      }

      this.files.push(file);
      await this.addPreview(file);
    }

    // Callback
    this.onFilesSelected(this.files);
  }

  async addPreview(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const previewsContainer = document.getElementById(`${this.containerId}-previews`);
        const index = this.files.length - 1;
        
        const previewDiv = document.createElement('div');
        previewDiv.className = 'preview-item';
        previewDiv.innerHTML = `
          <img src="${e.target.result}" alt="Preview">
          <button class="preview-remove" data-index="${index}">
            <span class="material-symbols-outlined" style="font-size: 16px;">close</span>
          </button>
        `;

        previewDiv.querySelector('.preview-remove').addEventListener('click', (e) => {
          e.stopPropagation();
          this.removeFile(parseInt(e.currentTarget.dataset.index));
        });

        previewsContainer.appendChild(previewDiv);
        this.previews.push(previewDiv);
        resolve();
      };

      reader.readAsDataURL(file);
    });
  }

  removeFile(index) {
    this.files.splice(index, 1);
    
    const previewsContainer = document.getElementById(`${this.containerId}-previews`);
    previewsContainer.innerHTML = '';
    this.previews = [];

    // Rebuild previews
    this.files.forEach((file, i) => {
      this.addPreview(file);
    });

    this.onRemove(this.files);
  }

  getFiles() {
    return this.files;
  }

  clear() {
    this.files = [];
    this.previews = [];
    const previewsContainer = document.getElementById(`${this.containerId}-previews`);
    if (previewsContainer) {
      previewsContainer.innerHTML = '';
    }
  }

  setExistingImages(urls) {
    const previewsContainer = document.getElementById(`${this.containerId}-previews`);
    if (!previewsContainer) return;

    previewsContainer.innerHTML = '';
    
    urls.forEach((url, index) => {
      const previewDiv = document.createElement('div');
      previewDiv.className = 'preview-item';
      previewDiv.innerHTML = `
        <img src="${url}" alt="Existing image">
        <button class="preview-remove" data-index="${index}" data-existing="true">
          <span class="material-symbols-outlined" style="font-size: 16px;">close</span>
        </button>
      `;

      previewDiv.querySelector('.preview-remove').addEventListener('click', (e) => {
        e.stopPropagation();
        previewDiv.remove();
        this.onRemove(url, index);
      });

      previewsContainer.appendChild(previewDiv);
    });
  }
}
