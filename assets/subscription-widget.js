// Dynamic selling plan detection - no hardcoded IDs needed

class SubscriptionWidget extends HTMLElement {
  constructor() {
    super();
    this.productId = this.dataset.productId;
    this.variantId = this.dataset.variantId;
    this.basePrice = parseInt(this.dataset.basePrice);
    this.comparePrice = parseInt(this.dataset.compareAtPrice) || this.basePrice;
    this.currency = this.dataset.currency || '$';
    
    // DEFAULT TO SUBSCRIPTION
    this.purchaseType = 'subscription';
    this.deliveryFrequency = 3;
    this.currentDiscount = 20;
    this.onetimeQuantity = 1; // Track one-time quantity separately
    
    this.init();
  }

  init() {
    // Listen for various cart events to maintain quantity
    const cartEvents = ['cart:updated', 'cart:add', 'variant:change'];
    cartEvents.forEach(event => {
      document.addEventListener(event, () => {
        if (this.purchaseType === 'onetime') {
          // Restore quantity after cart operations
          setTimeout(() => {
            this.syncQuantityWithTheme(this.onetimeQuantity);
          }, 100);
        }
      });
    });

    // Watch for quantity input changes and preserve our value
    this.observeQuantityChanges();

    setTimeout(() => {
      this.ensureSectionVisible();
      this.setupEventListeners();
      this.updateSectionHeading();
      this.updateDescriptions();
      this.updatePriceDisplay();
      this.updateQuantitySelector();
      this.setupSubscriptionPerksPopup();
      
      // Sync with Appstle after a delay to ensure it's loaded
      setTimeout(() => {
        this.syncWithAppstle();
      }, 800);
    }, 100);
  }

  observeQuantityChanges() {
    // Watch for external changes to quantity input
    const quantityInput = document.querySelector('input[name="quantity"]') || 
                         document.querySelector('.quantity__input');
    
    if (quantityInput) {
      const observer = new MutationObserver(() => {
        if (this.purchaseType === 'onetime' && 
            parseInt(quantityInput.value) !== this.onetimeQuantity) {
          // Restore our saved quantity if it was changed externally
          setTimeout(() => {
            this.syncQuantityWithTheme(this.onetimeQuantity);
          }, 50);
        }
      });

      observer.observe(quantityInput, { 
        attributes: true, 
        attributeFilter: ['value'] 
      });

      // Also listen for input events
      quantityInput.addEventListener('input', () => {
        if (this.purchaseType === 'onetime') {
          // Update our saved quantity if user manually changes it
          const newValue = parseInt(quantityInput.value);
          if (newValue > 0) {
            this.onetimeQuantity = newValue;
          }
        }
      });
    }
  }

  ensureSectionVisible() {
    const deliverySection = this.querySelector('.delivery-schedule-section');
    if (deliverySection) {
      deliverySection.style.display = 'block';
      deliverySection.style.visibility = 'visible';
    }
  }

  setupEventListeners() {
    // Purchase type change
    const purchaseTypeRadios = this.querySelectorAll('input[name="purchase_type"]');
    purchaseTypeRadios.forEach((radio) => {
      radio.addEventListener('change', (e) => {
        this.purchaseType = e.target.value;
        this.ensureSectionVisible();
        this.updateSectionHeading();
        this.updateDescriptions();
        this.updatePriceDisplay();
        this.updateQuantitySelector();
        
        // Handle quantity based on purchase type
        if (this.purchaseType === 'subscription') {
          // Always reset to 1 for subscriptions
          this.syncQuantityWithTheme(1);
        } else {
          // For one-time, restore the saved quantity or use delivery frequency
          const selectedFrequency = this.querySelector('input[name="delivery_frequency"]:checked');
          if (selectedFrequency) {
            this.onetimeQuantity = parseInt(selectedFrequency.value);
            this.syncQuantityWithTheme(this.onetimeQuantity);
          }
        }
        
        this.syncWithAppstle();
      });
    });

    // Delivery frequency change
    const deliveryRadios = this.querySelectorAll('input[name="delivery_frequency"]');
    deliveryRadios.forEach((radio) => {
      radio.addEventListener('change', (e) => {
        this.deliveryFrequency = parseInt(e.target.value);
        
        // For one-time purchases, update and persist quantity
        if (this.purchaseType === 'onetime') {
          this.onetimeQuantity = parseInt(e.target.value);
          this.syncQuantityWithTheme(this.onetimeQuantity);
        } else {
          this.syncWithAppstle();
        }
        
        // Update buy button pricing
        this.updateBuyButton();
      });
    });
  }

  syncWithAppstle() {
    this.waitForAppstle().then(() => {
      if (this.purchaseType === 'subscription') {
        this.clickAppstleSubscriptionButton();
        
        setTimeout(() => {
          this.clickAppstleFrequency();
        }, 300);
      } else {
        this.clickAppstleOneTimeButton();
      }
    }).catch(err => {
      // Silently handle Appstle sync errors
    });
  }

  waitForAppstle(maxAttempts = 30) {
    return new Promise((resolve, reject) => {
      let attempts = 0;
      
      const checkAppstle = () => {
        const appstleWrapper = document.querySelector('.appstle_subscription_wrapper');
        const subscribeButton = document.querySelector('input[name="selling_plan"]');
        
        if (appstleWrapper && subscribeButton) {
          resolve();
        } else if (attempts >= maxAttempts) {
          reject('Appstle widget not found after maximum attempts');
        } else {
          attempts++;
          setTimeout(checkAppstle, 300);
        }
      };
      
      checkAppstle();
    });
  }

  clickAppstleSubscriptionButton() {
    const subscribeRadio = document.querySelector('input[name="selling_plan"][value*="1088"]');
    const subscribeLabel = document.querySelector('#appstle_selling_plan_label_20');
    
    if (subscribeRadio && !subscribeRadio.checked) {
      setTimeout(() => {
        if (subscribeLabel) {
          subscribeLabel.click();
        } else {
          subscribeRadio.click();
        }
        console.log('✅ Clicked subscribe radio button');
      }, 100);
    } else if (!subscribeRadio) {
      console.warn('⚠️ Subscribe radio button not found');
    } else {
      console.log('ℹ️ Subscribe already selected');
    }
  }

  clickAppstleOneTimeButton() {
    const oneTimeRadio = document.querySelector('input[name="selling_plan"][value=""]');
    const oneTimeLabel = document.querySelector('#appstle_selling_plan_label_10');
    
    if (oneTimeRadio && !oneTimeRadio.checked) {
      setTimeout(() => {
        if (oneTimeLabel) {
          oneTimeLabel.click();
        } else {
          oneTimeRadio.click();
        }
        console.log('✅ Clicked one-time purchase radio button');
      }, 100);
    } else if (!oneTimeRadio) {
      console.warn('⚠️ One-time radio button not found');
    } else {
      console.log('ℹ️ One-time already selected');
    }
  }

  clickAppstleFrequency() {
    const frequencyMap = {
      1: '1 Month',
      2: '2 Month',
      3: '3 Month'
    };
    
    const searchText = frequencyMap[this.deliveryFrequency];
    if (!searchText) {
      console.warn('⚠️ Invalid frequency:', this.deliveryFrequency);
      return;
    }

    const frequencyRadios = document.querySelectorAll('input[name="selling_plan_radio"]');
    console.log(`📋 Found ${frequencyRadios.length} frequency options`);
    
    let foundRadio = null;
    
    frequencyRadios.forEach(radio => {
      const label = radio.closest('.appstle-radio-wrapper')?.querySelector('.sellingplan');
      if (label && label.textContent.includes(searchText)) {
        foundRadio = radio;
        console.log(`🎯 Found match: ${label.textContent}`);
      }
    });
    
    if (foundRadio) {
      setTimeout(() => {
        if (!foundRadio.checked) {
          foundRadio.click();
          console.log(`✅ Clicked ${searchText} frequency radio`);
        } else {
          console.log(`ℹ️ ${searchText} already selected`);
        }
      }, 100);
    } else {
      console.warn(`⚠️ Frequency radio not found for: ${searchText}`);
      console.log('Available options:', Array.from(frequencyRadios).map(r => {
        const label = r.closest('.appstle-radio-wrapper')?.querySelector('.sellingplan');
        return label ? label.textContent : 'no label';
      }));
    }
  }

  updatePriceDisplay() {
    const deliveryOptions = this.querySelectorAll('.delivery-option');
    
    deliveryOptions.forEach(option => {
      const subscriptionDisplays = option.querySelectorAll('.subscription-display');
      const onetimeDisplays = option.querySelectorAll('.onetime-display');
      const subscriptionSave = option.querySelector('.subscription-save');
      const onetimeSave = option.querySelector('.onetime-save');
      const frequency = parseInt(option.dataset.frequency);
      
      if (this.purchaseType === 'subscription') {
        // Show subscription pricing
        subscriptionDisplays.forEach(el => el.style.display = 'block');
        onetimeDisplays.forEach(el => el.style.display = 'none');
        if (subscriptionSave) subscriptionSave.style.display = 'inline-block';
        if (onetimeSave) onetimeSave.style.display = 'none';
      } else {
        // Show one-time pricing
        subscriptionDisplays.forEach(el => el.style.display = 'none');
        onetimeDisplays.forEach(el => el.style.display = 'block');
        if (subscriptionSave) subscriptionSave.style.display = 'none';
        
        // Calculate and show one-time save amount
        if (onetimeSave) {
          const saveValueElement = onetimeSave.querySelector('.onetime-save-value');
          let discountPercent = 0;
          
          if (frequency === 3) {
            discountPercent = 10;
          } else if (frequency === 2) {
            discountPercent = 5;
          }
          
          if (discountPercent > 0 && saveValueElement) {
            // Get base price from currency data (price is in cents, convert to dollars)
            const basePriceCents = parseFloat(this.dataset.basePrice) || 0;
            const basePrice = basePriceCents / 100;
            const totalPrice = basePrice * frequency;
            const discountedPrice = totalPrice * (1 - discountPercent / 100);
            const saveAmount = totalPrice - discountedPrice;
            
            // Format as currency
            const currency = this.dataset.currency || '$';
            const formattedSaveAmount = currency + saveAmount.toFixed(2);
            
            saveValueElement.textContent = formattedSaveAmount;
            onetimeSave.style.display = 'inline-block';
          } else {
            onetimeSave.style.display = 'none';
          }
        }
      }
    });
    
    // Update buy button with current pricing
    this.updateBuyButton();
  }

  updateBuyButton() {
    const buyButton = document.querySelector('.product-form__submit span');
    if (!buyButton) return;
    
    const selectedFrequency = this.querySelector('input[name="delivery_frequency"]:checked');
    if (!selectedFrequency) return;
    
    const frequency = parseInt(selectedFrequency.value);
    const basePriceCents = parseFloat(this.dataset.basePrice) || 0;
    const basePrice = basePriceCents / 100;
    
    if (this.purchaseType === 'onetime') {
      let discountPercent = 0;
      if (frequency === 3) {
        discountPercent = 10;
      } else if (frequency === 2) {
        discountPercent = 5;
      }
      
      const totalPrice = basePrice * frequency;
      const currency = this.dataset.currency || '$';
      
      if (discountPercent > 0) {
        const discountedPrice = totalPrice * (1 - discountPercent / 100);
        const formattedDiscountedPrice = currency + discountedPrice.toFixed(2);
        const formattedOriginalPrice = currency + totalPrice.toFixed(2);
        buyButton.innerHTML = `Add to cart | ${formattedDiscountedPrice} <span class="compare-price-strike">${formattedOriginalPrice}</span>`;
      } else {
        const formattedPrice = currency + totalPrice.toFixed(2);
        buyButton.textContent = `Add to cart | ${formattedPrice}`;
      }
    } else {
      // For subscription, show discounted price and original price
      const selectedOption = this.querySelector('.delivery-option input[name="delivery_frequency"]:checked');
      if (selectedOption) {
        const option = selectedOption.closest('.delivery-option');
        const subscriptionPriceElement = option.querySelector('.subscription-price');
        const originalPriceElement = option.querySelector('.original-monthly');
        
        if (subscriptionPriceElement && originalPriceElement) {
          const subscriptionPriceText = subscriptionPriceElement.textContent.replace('/month', '');
          const originalPriceText = originalPriceElement.textContent.replace('/month', '');
          buyButton.innerHTML = `Add to cart | ${subscriptionPriceText} <span class="compare-price-strike">${originalPriceText}</span>`;
        } else if (subscriptionPriceElement) {
          const subscriptionPriceText = subscriptionPriceElement.textContent.replace('/month', '');
          buyButton.textContent = `Add to cart | ${subscriptionPriceText}`;
        } else {
          const formattedPrice = this.dataset.currency + basePrice.toFixed(2);
          buyButton.textContent = `Add to cart | ${formattedPrice}`;
        }
      } else {
        const formattedPrice = this.dataset.currency + basePrice.toFixed(2);
        buyButton.textContent = `Add to cart | ${formattedPrice}`;
      }
    }
  }


  formatPrice(price) {
    return `${this.currency}${(price / 100).toFixed(2)}`;
  }

  updateSectionHeading() {
    const sectionTitle = this.querySelector('.section-title');
    if (sectionTitle) {
      // Store the shipping text element if it exists
      const shippingText = sectionTitle.querySelector('.shipping-text');
      
      // Update the main heading text
      const newHeadingText = this.purchaseType === 'subscription' ? 
        'Delivery Schedule:' : 'Servings:';
      
      // Clear the content and add the new heading text
      sectionTitle.innerHTML = newHeadingText;
      
      // Re-add the shipping text if it existed
      if (shippingText) {
        sectionTitle.appendChild(shippingText);
      }
    }
  }

  updateDescriptions() {
    const descriptions = this.querySelectorAll('.description-text');
    descriptions.forEach((desc, index) => {
      const frequency = [3, 2, 1][index];
      desc.textContent = this.purchaseType === 'subscription' ?
        `${frequency} month supply, delivered every ${frequency} month${frequency > 1 ? 's' : ''}` :
        `${frequency} month supply, delivered once`;
    });
  }

  updateQuantitySelector() {
    // Maintain quantity persistence for one-time purchases
    if (this.purchaseType === 'onetime') {
      // Use saved quantity or current frequency selection
      const selectedFrequency = this.querySelector('input[name="delivery_frequency"]:checked');
      if (selectedFrequency) {
        const frequencyValue = parseInt(selectedFrequency.value);
        // Update saved quantity if it matches the frequency
        if (this.onetimeQuantity === 1 || this.onetimeQuantity === frequencyValue) {
          this.onetimeQuantity = frequencyValue;
        }
        this.syncQuantityWithTheme(this.onetimeQuantity);
      }
    }
  }

  syncQuantityWithTheme(quantity) {
    // Find the theme's quantity input
    const themeQuantityInput = document.querySelector('#Quantity-template--' + document.querySelector('[data-section-id]')?.dataset.sectionId) || 
                              document.querySelector('input[name="quantity"]') ||
                              document.querySelector('.quantity__input');
    
    if (themeQuantityInput) {
      themeQuantityInput.value = quantity;
      
      // Trigger change event to update any listeners
      const changeEvent = new Event('change', { bubbles: true });
      themeQuantityInput.dispatchEvent(changeEvent);
      
      // Also trigger input event for some themes
      const inputEvent = new Event('input', { bubbles: true });
      themeQuantityInput.dispatchEvent(inputEvent);
    }
  }

    // Add click event to why-subscribe link
    const whySubscribeLink = this.querySelector('.why-subscribe a');
    if (whySubscribeLink) {
      whySubscribeLink.addEventListener('click', (e) => {
        e.preventDefault();
        const popup = document.querySelector('.subscription-perks-popup');
        if (popup) {
          popup.classList.add('show');
        }
      });
    }

    // Add close functionality
    const closeBtn = document.querySelector('.subscription-perks-close');
    const popup = document.querySelector('.subscription-perks-popup');
    
    if (closeBtn && popup) {
      closeBtn.addEventListener('click', () => {
        popup.classList.remove('show');
      });

      // Close on background click
      popup.addEventListener('click', (e) => {
        if (e.target === popup) {
          popup.classList.remove('show');
        }
      });

      // Close on escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && popup.classList.contains('show')) {
          popup.classList.remove('show');
        }
      });
    }
  }
}

customElements.define('subscription-widget', SubscriptionWidget);

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.custom-subscription-wrapper').forEach(wrapper => {
    if (!wrapper.closest('subscription-widget')) {
      const widget = document.createElement('subscription-widget');
      widget.innerHTML = wrapper.innerHTML;
      Array.from(wrapper.attributes).forEach(attr => {
        widget.setAttribute(attr.name, attr.value);
      });
      wrapper.parentNode.replaceChild(widget, wrapper);
    }
  });
});

if (document.readyState !== 'loading') {
  document.querySelectorAll('.custom-subscription-wrapper').forEach(wrapper => {
    if (!wrapper.closest('subscription-widget')) {
      const widget = document.createElement('subscription-widget');
      widget.innerHTML = wrapper.innerHTML;
      Array.from(wrapper.attributes).forEach(attr => {
        widget.setAttribute(attr.name, attr.value);
      });
      wrapper.parentNode.replaceChild(widget, wrapper);
    }
  });
}
