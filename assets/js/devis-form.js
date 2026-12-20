/**
 * Devis Form Submission Handler with Validation
 * Using Formspree for free email service
 */

(function() {
  "use strict";

  // Your Formspree endpoint - REPLACE WITH YOUR OWN
  // Get yours free at: https://formspree.io/
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mlgrqkvk';
  
  const form = document.getElementById('devis-form-element');
  const loadingSpinner = document.getElementById('loading-spinner');
  const successMessage = document.getElementById('success-message');
  const errorMessage = document.getElementById('error-message');
  const validationMessage = document.getElementById('validation-message');
  const validationText = document.getElementById('validation-text');

  // Form fields
  const nomField = document.getElementById('nom');
  const referenceStegField = document.getElementById('reference_steg');
  const emailField = document.getElementById('email');
  const telephoneField = document.getElementById('telephone');
  const villeField = document.getElementById('ville');

  // Real-time validation for Reference STEG (9 digits only)
  if (referenceStegField) {
    referenceStegField.addEventListener('input', function(e) {
      // Remove non-numeric characters
      this.value = this.value.replace(/[^0-9]/g, '');
      
      // Limit to 9 digits
      if (this.value.length > 9) {
        this.value = this.value.slice(0, 9);
      }

      // Visual feedback
      if (this.value.length === 9) {
        this.classList.remove('is-invalid');
        this.classList.add('is-valid');
      } else if (this.value.length > 0) {
        this.classList.remove('is-valid');
        this.classList.add('is-invalid');
      } else {
        this.classList.remove('is-valid', 'is-invalid');
      }
    });
  }

  // Real-time validation for Telephone (8 digits only)
  if (telephoneField) {
    telephoneField.addEventListener('input', function(e) {
      // Remove non-numeric characters
      this.value = this.value.replace(/[^0-9]/g, '');
      
      // Limit to 8 digits
      if (this.value.length > 8) {
        this.value = this.value.slice(0, 8);
      }

      // Visual feedback
      if (this.value.length === 8) {
        this.classList.remove('is-invalid');
        this.classList.add('is-valid');
      } else if (this.value.length > 0) {
        this.classList.remove('is-valid');
        this.classList.add('is-invalid');
      } else {
        this.classList.remove('is-valid', 'is-invalid');
      }
    });
  }

  // Email validation feedback (OPTIONAL - only validate if user enters something)
  if (emailField) {
    emailField.addEventListener('blur', function() {
      // Only validate if the user entered something
      if (this.value.trim().length > 0) {
        if (this.checkValidity()) {
          this.classList.remove('is-invalid');
          this.classList.add('is-valid');
        } else {
          this.classList.remove('is-valid');
          this.classList.add('is-invalid');
        }
      } else {
        // If empty, remove all validation classes (it's optional)
        this.classList.remove('is-valid', 'is-invalid');
      }
    });
  }

  // Name validation feedback
  if (nomField) {
    nomField.addEventListener('blur', function() {
      if (this.value.trim().length > 0) {
        this.classList.remove('is-invalid');
        this.classList.add('is-valid');
      } else {
        this.classList.remove('is-valid');
        this.classList.add('is-invalid');
      }
    });
  }

  // Ville validation feedback
  if (villeField) {
    villeField.addEventListener('blur', function() {
      if (this.value.trim().length > 0) {
        this.classList.remove('is-invalid');
        this.classList.add('is-valid');
      } else {
        this.classList.remove('is-valid');
        this.classList.add('is-invalid');
      }
    });
  }

  // Form submission
  if (form) {
    form.addEventListener('submit', async function(e) {
      e.preventDefault();

      // Hide all previous messages
      successMessage.style.display = 'none';
      errorMessage.style.display = 'none';
      validationMessage.style.display = 'none';

      // Custom validation
      let validationErrors = [];

      // Validate Name
      if (!nomField.value.trim()) {
        validationErrors.push('Le nom est obligatoire');
        nomField.classList.add('is-invalid');
      }

      // Validate Reference STEG (exactly 9 digits)
      const refSteg = referenceStegField.value.trim();
      if (!refSteg) {
        validationErrors.push('La référence STEG est obligatoire');
        referenceStegField.classList.add('is-invalid');
      } else if (!/^[0-9]{9}$/.test(refSteg)) {
        validationErrors.push('La référence STEG doit contenir exactement 9 chiffres');
        referenceStegField.classList.add('is-invalid');
      }

      // Validate Email (OPTIONAL - only validate format if provided)
      const emailValue = emailField.value.trim();
      if (emailValue.length > 0 && !emailField.checkValidity()) {
        validationErrors.push('L\'email n\'est pas valide');
        emailField.classList.add('is-invalid');
      }

      // Validate Telephone (exactly 8 digits)
      const tel = telephoneField.value.trim();
      if (!tel) {
        validationErrors.push('Le téléphone est obligatoire');
        telephoneField.classList.add('is-invalid');
      } else if (!/^[0-9]{8}$/.test(tel)) {
        validationErrors.push('Le téléphone doit contenir exactement 8 chiffres');
        telephoneField.classList.add('is-invalid');
      }

      // Validate Ville (required)
      if (!villeField.value.trim()) {
        validationErrors.push('La ville est obligatoire');
        villeField.classList.add('is-invalid');
      }

      // If validation errors, show them and stop
      if (validationErrors.length > 0) {
        validationText.innerHTML = validationErrors.join('<br>');
        validationMessage.style.display = 'block';
        validationMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      // Show loading spinner
      loadingSpinner.style.display = 'block';
      
      // Disable submit button
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> Envoi en cours...';

      try {
        // Get form data
        const formData = new FormData(form);

        // Send to Formspree
        const response = await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        // Hide loading
        loadingSpinner.style.display = 'none';

        if (response.ok) {
          // Success
          successMessage.style.display = 'block';
          form.reset();
          
          // Remove validation classes
          document.querySelectorAll('.is-valid, .is-invalid').forEach(el => {
            el.classList.remove('is-valid', 'is-invalid');
          });
          
          // Scroll to success message
          successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });

          // Re-enable button after 3 seconds
          setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="bi bi-send"></i> Envoyer ma Demande de Devis';
          }, 3000);

        } else {
          // Error
          errorMessage.style.display = 'block';
          errorMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<i class="bi bi-send"></i> Envoyer ma Demande de Devis';
        }

      } catch (error) {
        // Network error
        console.error('Error:', error);
        loadingSpinner.style.display = 'none';
        errorMessage.style.display = 'block';
        errorMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-send"></i> Envoyer ma Demande de Devis';
      }
    });
  }

})();