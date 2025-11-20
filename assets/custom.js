$(document).ready(function () {
  var showChar = 300; // nombre de caractères à afficher avant de tronquer le texte
  var ellipsestext = "..."; // texte qui indique que le texte est tronqué
  var moretext = "Voir plus"; // texte du bouton "Load more"
  var lesstext = "Voir moins"; // texte du bouton "Load less"

  $(".t4s-timeline-heading").each(function () {
    var content = $(this).html();

    if (content.length > showChar) {
      var c = content.substr(0, showChar);
      var h = content.substr(showChar, content.length - showChar);

      var html =
        '<span class="content-main"><span class="content-truncated">' +
        c +
        '<span class="content-ellipsis">' +
        ellipsestext +
        '</span></span><span class="content-more">' +
        h +
        '</span></span><a href="#" class="more-link">' +
        moretext +
        "</a>";

      $(this).html(html);
      $(this).find(".content-more").hide();
    }
  });

  $(".more-link").click(function (event) {
    event.preventDefault();

    var $this = $(this);
    var $contentMain = $this.prev(".content-main");
    var $contentTruncated = $contentMain.find(".content-truncated");
    var $contentEllipsis = $contentTruncated.find(".content-ellipsis");
    var $contentMore = $contentMain.find(".content-more");

    if ($this.hasClass("less")) {
      $this.removeClass("less");
      $this.text(moretext);
      $contentTruncated.addClass("truncated");
      $contentMore.hide();
      $contentEllipsis.show();
    } else {
      $this.addClass("less");
      $this.text(lesstext);
      $contentTruncated.removeClass("truncated");
      $contentMore.show();
      $contentEllipsis.hide();
    }
  });
});

// Sélectionnez les éléments de la timeline
const timelineItems = document.querySelectorAll(".t4s-timeline-item");

// Initialisez le compteur de timeline items affichés
let displayedItems = 1;

// Sélectionnez le bouton "Load more"
const loadMoreButton = document.createElement("button");
loadMoreButton.textContent = "+";
loadMoreButton.classList.add("load-more");
loadMoreButton.addEventListener("click", function () {
  // Affichez le prochain élément de la timeline et incrémentez le compteur
  timelineItems[displayedItems].style.display = "block";
  displayedItems++;

  // Masquez le bouton "Load more" si tous les éléments ont été affichés
  if (displayedItems === timelineItems.length) {
    loadMoreButton.style.display = "none";
  }
});

// Masquez tous les éléments sauf le premier
for (let i = 1; i < timelineItems.length; i++) {
  timelineItems[i].style.display = "none";
}

// Ajoutez le bouton "Load more" à la section de la timeline
document.querySelector(".t4s-timeline-wrapper").appendChild(loadMoreButton);
document.querySelector(".t4s-timeline-wrapper").style.textAlign = "center";
