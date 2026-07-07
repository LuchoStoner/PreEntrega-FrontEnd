document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "tallerCarrito";
  const productsContainer = document.getElementById("productos-container");
  const cartCount = document.getElementById("cart-count");
  const cartList = document.getElementById("cart-list");
  const cartTotal = document.getElementById("cart-total");
  const feedback = document.getElementById("feedback");
  const cartFeedback = document.getElementById("cart-feedback");
  const form = document.querySelector(".contact-form");
  const nombre = document.getElementById("nombre");
  const email = document.getElementById("email");
  const mensaje = document.getElementById("mensaje");
  const cartPageContainer = document.getElementById("cart-page-items");
  const cartPageTotal = document.getElementById("cart-page-total");
  const cartPageCount = document.getElementById("cart-page-count");
  const checkoutForm = document.getElementById("checkout-form");
  const checkoutFeedback = document.getElementById("checkout-feedback");
  const clearCartButton = document.getElementById("clear-cart-btn");
  const checkoutName = document.getElementById("checkout-name");
  const checkoutEmail = document.getElementById("checkout-email");
  const checkoutAddress = document.getElementById("checkout-address");

  const SCROLL_STORAGE_KEY = "tallerScrollPosition";

  let cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

  const getCartItemCount = () => cart.reduce((sum, item) => sum + item.quantity, 0);
  const getCartTotal = () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const saveScrollPosition = () => {
    sessionStorage.setItem(SCROLL_STORAGE_KEY, String(window.scrollY));
  };

  const restoreScrollPosition = () => {
    const savedPosition = sessionStorage.getItem(SCROLL_STORAGE_KEY);
    if (savedPosition === null) return;

    const targetPosition = Number(savedPosition);
    if (Number.isNaN(targetPosition)) return;

    window.requestAnimationFrame(() => {
      window.scrollTo(0, targetPosition);
    });
  };

  window.addEventListener("beforeunload", saveScrollPosition);
  window.addEventListener("scroll", saveScrollPosition, { passive: true });

  const saveCart = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  };

  const updateCartBadge = () => {
    if (!cartCount) return;
    cartCount.textContent = `Carrito: ${getCartItemCount()}`;
  };

  const showFeedback = (message, type = "success", target = feedback, autoHide = false) => {
    if (!target) return;
    target.textContent = message;
    target.className = `feedback ${type}`;

    if (autoHide) {
      clearTimeout(target.timeoutId);
      target.timeoutId = setTimeout(() => {
        target.textContent = "";
        target.className = "feedback";
      }, 2000);
    }
  };

  const renderCart = () => {
    if (!cartList || !cartCount || !cartTotal) return;

    cartList.innerHTML = "";

    if (!cart.length) {
      cartList.innerHTML = "<li>Tu carrito está vacío.</li>";
      cartTotal.textContent = "Total: $0";
      updateCartBadge();
      return;
    }

    let total = 0;
    cart.forEach((item) => {
      total += item.price * item.quantity;
      const listItem = document.createElement("li");
      listItem.innerHTML = `<span>${item.title} x${item.quantity}</span><strong>$${(item.price * item.quantity).toFixed(2)}</strong>`;
      cartList.appendChild(listItem);
    });

    updateCartBadge();
    cartTotal.textContent = `Total: $${total.toFixed(2)}`;
  };

  const refreshCartUI = () => {
    saveCart();
    renderCart();
    renderCartPage();
  };

  const renderCartPage = () => {
    if (!cartPageContainer || !cartPageTotal || !cartPageCount) return;

    cartPageContainer.innerHTML = "";

    if (!cart.length) {
      cartPageContainer.innerHTML = "<p class='empty-cart'>Tu carrito está vacío.</p>";
      cartPageTotal.textContent = "Total: $0";
      cartPageCount.textContent = "0 productos";
      updateCartBadge();
      return;
    }

    let total = 0;
    cart.forEach((item) => {
      total += item.price * item.quantity;
      const row = document.createElement("article");
      row.className = "cart-page-item";
      row.innerHTML = `
        <div>
          <h3>${item.title}</h3>
          <p>Precio unitario: $${item.price.toFixed(2)}</p>
        </div>
        <div class="cart-page-actions">
          <label class="quantity-control">
            Cantidad:
            <input type="number" min="1" value="${item.quantity}" data-id="${item.id}" class="quantity-input">
          </label>
          <p>Subtotal: $${(item.price * item.quantity).toFixed(2)}</p>
          <button type="button" class="btn btn-small remove-btn" data-id="${item.id}">Eliminar</button>
        </div>
      `;
      cartPageContainer.appendChild(row);
    });

    cartPageCount.textContent = `${getCartItemCount()} productos`;
    cartPageTotal.textContent = `Total: $${total.toFixed(2)}`;
    updateCartBadge();
  };

  const normalizeTitle = (title = "") => {
    return title.trim().replace(/\s+/g, " ").replace(/,\s*.+$/, "");
  };

  const getSpanishProductData = (product) => {
    const translations = {
      "Fjallraven - Foldsack No. 1 Backpack": {
        title: "Mochila Fjallraven clásica",
        alt: "Mochila Fjallraven clásica"
      },
      "Mens Casual Premium Slim Fit T-Shirts": {
        title: "Camiseta casual premium para hombre",
        alt: "Camiseta casual premium para hombre"
      },
      "Mens Cotton Jacket": {
        title: "Chaqueta de algodón para hombre",
        alt: "Chaqueta de algodón para hombre"
      },
      "Mens Casual Slim Fit": {
        title: "Pantalón casual ajustado para hombre",
        alt: "Pantalón casual ajustado para hombre"
      },
      "John Hardy Women's Legends Naga Gold & Silver Dragon Station Chain Bracelet": {
        title: "Pulsera de cadena con diseño de dragón",
        alt: "Pulsera de cadena con diseño de dragón"
      },
      "Solid Gold Petite Micropave": {
        title: "Anillo de oro sólido petite",
        alt: "Anillo de oro sólido petite"
      }
    };

    const normalizedTitle = normalizeTitle(product.title);
    const translation = translations[normalizedTitle] || null;

    return {
      ...product,
      title: translation?.title || product.title,
      alt: translation?.alt || product.title
    };
  };

  const addToCart = (product) => {
    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }

    refreshCartUI();
    showFeedback(`${product.title} agregado al carrito.`, "success", cartFeedback, true);
  };

  const clearCart = () => {
    cart = [];
    refreshCartUI();
    showFeedback("Carrito vaciado correctamente.", "success", cartFeedback, true);
  };

  const removeFromCart = (id) => {
    cart = cart.filter((item) => item.id !== id);
    refreshCartUI();
  };

  const updateItemQuantity = (id, quantity) => {
    const parsedQuantity = Number(quantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      return;
    }

    cart = cart.map((item) => {
      if (item.id === id) {
        return { ...item, quantity: parsedQuantity };
      }
      return item;
    });

    saveCart();
    renderCart();
    renderCartPage();
  };

  const createProductCard = (product) => {
    const localizedProduct = getSpanishProductData(product);
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${localizedProduct.image}" alt="${localizedProduct.alt}">
      <h3>${localizedProduct.title}</h3>
      <p>$${localizedProduct.price.toFixed(2)}</p>
      <button type="button" class="btn btn-small">Agregar al carrito</button>
    `;

    card.querySelector("button").addEventListener("click", () => addToCart(localizedProduct));
    return card;
  };

  const renderProducts = async () => {
    if (!productsContainer) return;

    try {
      const response = await fetch("https://fakestoreapi.com/products?limit=6");
      if (!response.ok) throw new Error("No se pudo cargar la API");

      const products = await response.json();
      productsContainer.innerHTML = "";

      products.forEach((product) => {
        productsContainer.appendChild(createProductCard(product));
      });
    } catch (error) {
      productsContainer.innerHTML = "<p class='api-error'>No fue posible cargar los productos en este momento.</p>";
      console.error(error);
    }
  };

  if (checkoutForm) {
    checkoutForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!cart.length) {
        showFeedback("Tu carrito está vacío. Agrega productos antes de terminar la compra.", "error", checkoutFeedback);
        return;
      }

      const nameValue = checkoutName?.value.trim() || "";
      const emailValue = checkoutEmail?.value.trim() || "";
      const addressValue = checkoutAddress?.value.trim() || "";
      if (!nameValue || !emailValue || !addressValue) {
        showFeedback("Debes completar todos los campos antes de terminar la compra.", "error", checkoutFeedback);
        return;
      }

      if (!validateEmail(emailValue)) {
        showFeedback("Ingresa un correo electrónico válido.", "error", checkoutFeedback);
        checkoutEmail?.focus();
        return;
      }

      showFeedback("¡Compra finalizada con éxito! Gracias por tu compra.", "success", checkoutFeedback);
      checkoutForm.reset();
      cart = [];
      refreshCartUI();
    });
  }

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameValue = nombre?.value.trim() || "";
      const emailValue = email?.value.trim() || "";
      const messageValue = mensaje?.value.trim() || "";
      if (!nameValue) {
        showFeedback("Completa tu nombre antes de enviar.", "error", feedback);
        nombre?.focus();
        return;
      }

      if (!validateEmail(emailValue)) {
        showFeedback("Ingresa un correo electrónico válido.", "error", feedback);
        email?.focus();
        return;
      }

      if (!messageValue) {
        showFeedback("Escribe un mensaje para que podamos ayudarte.", "error", feedback);
        mensaje?.focus();
        return;
      }

      showFeedback("¡Gracias! Tu mensaje fue enviado correctamente.", "success", feedback);
      form.reset();
    });
  }

  if (clearCartButton) {
    clearCartButton.addEventListener("click", clearCart);
  }

  document.addEventListener("click", (event) => {
    const removeButton = event.target.closest(".remove-btn");
    if (!removeButton) return;
    removeFromCart(Number(removeButton.dataset.id));
  });

  document.addEventListener("input", (event) => {
    const quantityInput = event.target.closest(".quantity-input");
    if (!quantityInput) return;
    updateItemQuantity(Number(quantityInput.dataset.id), quantityInput.value);
  });

  const scrollToSectionFromQuery = () => {
    const params = new URLSearchParams(window.location.search);
    const sectionName = params.get("seccion");

    if (!sectionName) return;

    const targetSection = document.getElementById(sectionName);
    if (!targetSection) return;

    window.setTimeout(() => {
      targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState({}, "", `${window.location.pathname}#${sectionName}`);
    }, 200);
  };

  restoreScrollPosition();
  scrollToSectionFromQuery();
  renderCart();
  renderCartPage();
  renderProducts();
});
