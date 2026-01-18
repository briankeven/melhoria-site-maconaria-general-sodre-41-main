document.addEventListener("DOMContentLoaded", () => {
  const galleryItems = document.querySelectorAll(".gallery__item, .patron__zoom, .fachada__zoom");
  const modal = document.getElementById("galleryModal");
  const modalContent = document.getElementById("galleryContent");
  const closeBtn = document.querySelector(".gallery-modal__close");
  
  galleryItems.forEach(item => {
    item.addEventListener("click", () => {
      const type = item.dataset.type;
      const src = item.dataset.src;

      modalContent.innerHTML = "";

      if (type === "image") {
        const img = document.createElement("img");
        img.src = src;
        modalContent.appendChild(img);
      }

      if (type === "video") {
        const iframe = document.createElement("iframe");
        iframe.src = src;
        iframe.frameBorder = "0";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        iframe.allowFullscreen = true;

        // Ajuste CSS no JS
        iframe.style.width = "100%";
        iframe.style.maxWidth = "900px";
        iframe.style.height = "500px";
        iframe.style.display = "block";
        iframe.style.margin = "0 auto";

        modalContent.appendChild(iframe);
      }

      modal.classList.add("active");
    });
  });

  //fechar modal
  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", e => {
    if (e.target === modal) closeModal();
  });

  function closeModal() {
    modal.classList.remove("active");
    modalContent.innerHTML = "";
  }
});

