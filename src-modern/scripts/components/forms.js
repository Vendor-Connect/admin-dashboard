import Alpine from 'alpinejs';

document.addEventListener('alpine:init', () => {
  // Form Validation Component
  Alpine.data('formValidator', () => ({
    form: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      message: '',
      agree: false
    },
    errors: {},
    isSubmitting: false,

    init() {
      this.resetForm();
    },

    resetForm() {
      this.form = {
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        message: '',
        agree: false
      };
      this.errors = {};
      this.isSubmitting = false;
    },

    validateField(field) {
      this.errors[field] = '';

      switch (field) {
        case 'name':
          if (!this.form.name.trim()) {
            this.errors.name = 'Name is required';
          } else if (this.form.name.length < 2) {
            this.errors.name = 'Name must be at least 2 characters';
          }
          break;

        case 'email':
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!this.form.email.trim()) {
            this.errors.email = 'Email is required';
          } else if (!emailRegex.test(this.form.email)) {
            this.errors.email = 'Please enter a valid email address';
          }
          break;

        case 'password':
          if (!this.form.password) {
            this.errors.password = 'Password is required';
          } else if (this.form.password.length < 8) {
            this.errors.password = 'Password must be at least 8 characters';
          } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(this.form.password)) {
            this.errors.password = 'Password must contain uppercase, lowercase, and number';
          }
          break;

        case 'confirmPassword':
          if (this.form.password !== this.form.confirmPassword) {
            this.errors.confirmPassword = 'Passwords do not match';
          }
          break;

        case 'message':
          if (!this.form.message.trim()) {
            this.errors.message = 'Message is required';
          } else if (this.form.message.length < 10) {
            this.errors.message = 'Message must be at least 10 characters';
          }
          break;

        case 'agree':
          if (!this.form.agree) {
            this.errors.agree = 'You must agree to the terms';
          }
          break;
      }
    },

    validateForm() {
      this.errors = {};

      // Validate all fields
      Object.keys(this.form).forEach(field => {
        this.validateField(field);
      });

      return Object.keys(this.errors).length === 0;
    },

    async submitForm() {
      if (!this.validateForm()) {
        return;
      }

      this.isSubmitting = true;

      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Show success message
        this.showNotification('Form submitted successfully!', 'success');

        // Reset form
        this.resetForm();

      } catch (error) {
        this.showNotification('Failed to submit form. Please try again.', 'error');
      } finally {
        this.isSubmitting = false;
      }
    },

    showNotification(message, type) {
      // Use the global notification manager if available
      if (window.AdminApp && window.AdminApp.notificationManager) {
        window.AdminApp.notificationManager[type](message);
      } else {
        alert(message);
      }
    }
  }));

  // Contact Form Component
  Alpine.data('contactForm', () => ({
    form: {
      name: '',
      email: '',
      subject: '',
      message: '',
      priority: 'normal'
    },
    errors: {},
    isSubmitting: false,

    init() {
      this.resetForm();
    },

    resetForm() {
      this.form = {
        name: '',
        email: '',
        subject: '',
        message: '',
        priority: 'normal'
      };
      this.errors = {};
      this.isSubmitting = false;
    },

    validateField(field) {
      this.errors[field] = '';

      switch (field) {
        case 'name':
          if (!this.form.name.trim()) {
            this.errors.name = 'Name is required';
          }
          break;

        case 'email':
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!this.form.email.trim()) {
            this.errors.email = 'Email is required';
          } else if (!emailRegex.test(this.form.email)) {
            this.errors.email = 'Please enter a valid email address';
          }
          break;

        case 'subject':
          if (!this.form.subject.trim()) {
            this.errors.subject = 'Subject is required';
          }
          break;

        case 'message':
          if (!this.form.message.trim()) {
            this.errors.message = 'Message is required';
          } else if (this.form.message.length < 10) {
            this.errors.message = 'Message must be at least 10 characters';
          }
          break;
      }
    },

    validateForm() {
      this.errors = {};
      Object.keys(this.form).forEach(field => {
        if (field !== 'priority') { // Skip priority validation
          this.validateField(field);
        }
      });
      return Object.keys(this.errors).length === 0;
    },

    async submitContact() {
      if (!this.validateForm()) {
        return;
      }

      this.isSubmitting = true;

      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        this.showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
        this.resetForm();

      } catch (error) {
        this.showNotification('Failed to send message. Please try again.', 'error');
      } finally {
        this.isSubmitting = false;
      }
    },

    showNotification(message, type) {
      if (window.AdminApp && window.AdminApp.notificationManager) {
        window.AdminApp.notificationManager[type](message);
      } else {
        alert(message);
      }
    }
  }));

  // Multi-step Form Component
  Alpine.data('multiStepForm', () => ({
    currentStep: 1,
    totalSteps: 3,
    form: {
      personal: {
        firstName: '',
        lastName: '',
        email: '',
        phone: ''
      },
      account: {
        username: '',
        password: '',
        confirmPassword: ''
      },
      preferences: {
        newsletter: false,
        notifications: true,
        theme: 'light'
      }
    },
    errors: {},
    isSubmitting: false,

    init() {
      this.resetForm();
    },

    resetForm() {
      this.form = {
        personal: {
          firstName: '',
          lastName: '',
          email: '',
          phone: ''
        },
        account: {
          username: '',
          password: '',
          confirmPassword: ''
        },
        preferences: {
          newsletter: false,
          notifications: true,
          theme: 'light'
        }
      };
      this.errors = {};
      this.currentStep = 1;
      this.isSubmitting = false;
    },

    nextStep() {
      if (this.validateCurrentStep()) {
        if (this.currentStep < this.totalSteps) {
          this.currentStep++;
        }
      }
    },

    prevStep() {
      if (this.currentStep > 1) {
        this.currentStep--;
      }
    },

    validateCurrentStep() {
      this.errors = {};

      switch (this.currentStep) {
        case 1:
          if (!this.form.personal.firstName.trim()) this.errors.firstName = 'First name is required';
          if (!this.form.personal.lastName.trim()) this.errors.lastName = 'Last name is required';
          if (!this.form.personal.email.trim()) this.errors.email = 'Email is required';
          break;

        case 2:
          if (!this.form.account.username.trim()) this.errors.username = 'Username is required';
          if (!this.form.account.password) this.errors.password = 'Password is required';
          if (this.form.account.password !== this.form.account.confirmPassword) {
            this.errors.confirmPassword = 'Passwords do not match';
          }
          break;

        case 3:
          // No validation needed for preferences
          break;
      }

      return Object.keys(this.errors).length === 0;
    },

    async submitMultiStepForm() {
      if (!this.validateCurrentStep()) {
        return;
      }

      this.isSubmitting = true;

      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));

        this.showNotification('Account created successfully!', 'success');
        this.resetForm();

      } catch (error) {
        this.showNotification('Failed to create account. Please try again.', 'error');
      } finally {
        this.isSubmitting = false;
      }
    },

    get progressPercentage() {
      return ((this.currentStep - 1) / (this.totalSteps - 1)) * 100;
    },

    showNotification(message, type) {
      if (window.AdminApp && window.AdminApp.notificationManager) {
        window.AdminApp.notificationManager[type](message);
      } else {
        alert(message);
      }
    }
  }));

  // File Upload Component
  Alpine.data('fileUpload', () => ({
    files: [],
    isDragging: false,
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],

    init() {
      this.setupDragAndDrop();
    },

    setupDragAndDrop() {
      const dropZone = document.querySelector('[x-data="fileUpload"] .drop-zone');
      if (!dropZone) return;

      ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, this.preventDefaults, false);
      });

      ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => this.isDragging = true, false);
      });

      ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => this.isDragging = false, false);
      });

      dropZone.addEventListener('drop', this.handleDrop.bind(this), false);
    },

    preventDefaults(e) {
      e.preventDefault();
      e.stopPropagation();
    },

    handleDrop(e) {
      const dt = e.dataTransfer;
      const files = dt.files;
      this.handleFiles(files);
    },

    handleFileSelect(event) {
      const files = event.target.files;
      this.handleFiles(files);
    },

    handleFiles(fileList) {
      [...fileList].forEach(file => {
        if (this.validateFile(file)) {
          this.files.push({
            name: file.name,
            size: file.size,
            type: file.type,
            file: file,
            preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
          });
        }
      });
    },

    validateFile(file) {
      if (file.size > this.maxFileSize) {
        this.showNotification(`File ${file.name} is too large. Maximum size is 5MB.`, 'error');
        return false;
      }

      if (!this.allowedTypes.includes(file.type)) {
        this.showNotification(`File type ${file.type} is not allowed.`, 'error');
        return false;
      }

      return true;
    },

    removeFile(index) {
      if (this.files[index].preview) {
        URL.revokeObjectURL(this.files[index].preview);
      }
      this.files.splice(index, 1);
    },

    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    async uploadFiles() {
      if (this.files.length === 0) {
        this.showNotification('Please select files to upload.', 'warning');
        return;
      }

      try {
        // Simulate upload
        for (const fileData of this.files) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }

        this.showNotification(`${this.files.length} file(s) uploaded successfully!`, 'success');
        this.clearFiles();

      } catch (error) {
        this.showNotification('Upload failed. Please try again.', 'error');
      }
    },

    clearFiles() {
      this.files.forEach(file => {
        if (file.preview) {
          URL.revokeObjectURL(file.preview);
        }
      });
      this.files = [];
    },

    showNotification(message, type) {
      if (window.AdminApp && window.AdminApp.notificationManager) {
        window.AdminApp.notificationManager[type](message);
      } else {
        alert(message);
      }
    }
  }));
});
