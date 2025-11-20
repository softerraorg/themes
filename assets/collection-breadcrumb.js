// Collection Breadcrumb Handler with localStorage
document.addEventListener('DOMContentLoaded', function() {
  // Function to save the current collection to localStorage when navigating to a product
  function saveCurrentCollection() {
    // Get the current page URL
    const currentUrl = window.location.href;
    
    // Check if we're on a collection page
    if (currentUrl.includes('/collections/')) {
      // Extract collection info
      const urlParts = currentUrl.split('/collections/');
      if (urlParts.length > 1) {
        const collectionPath = urlParts[1].split('/')[0];
        const collectionTitle = document.querySelector('h1')?.innerText || collectionPath;
        
        // Save collection info to localStorage
        localStorage.setItem('lastVisitedCollection', JSON.stringify({
          path: collectionPath,
          title: collectionTitle,
          url: `/collections/${collectionPath}`
        }));
      }
    }
  }
  
  // Function to update breadcrumb on product pages
  function updateProductBreadcrumb() {
    // Check if we're on a product page
    if (window.location.pathname.includes('/products/')) {
      const breadcrumbLink = document.querySelector('.t4s-pr-breadcrumb a');
      
      // Only modify if breadcrumb exists
      if (breadcrumbLink) {
        const lastCollection = localStorage.getItem('lastVisitedCollection');
        
        if (lastCollection) {
          try {
            const collectionData = JSON.parse(lastCollection);
            
            // Update the collection link and title
            breadcrumbLink.href = collectionData.url;
            breadcrumbLink.textContent = collectionData.title;
            
            // Also update the back button if it exists
            const backButton = document.querySelector('.t4s-nav-back');
            if (backButton) {
              backButton.href = collectionData.url;
              const backButtonText = backButton.querySelector('.t4s-text-pr');
              if (backButtonText) {
                // Get translation for "Back to" and replace collection title
                const currentText = backButtonText.textContent;
                const translationParts = currentText.split(':');
                if (translationParts.length > 1) {
                  backButtonText.textContent = translationParts[0] + ': ' + collectionData.title;
                }
              }
            }
          } catch (e) {
            console.error("Error parsing collection data from localStorage:", e);
          }
        }
      }
    }
  }
  
  // Save collection data when clicking on product links from collection pages
  const productLinksInCollections = document.querySelectorAll('.t4s-product-wrapper a, .t4s-product a');
  productLinksInCollections.forEach(link => {
    link.addEventListener('click', saveCurrentCollection);
  });
  
  // Update breadcrumb when on product pages
  updateProductBreadcrumb();
}); 