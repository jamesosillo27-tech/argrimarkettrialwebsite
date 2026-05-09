// Check if using the correct port
if (window.location.port === '5500') {
    const msg = "⚠️ WARNING: You are using Port 5500 (Live Server).\n\nAuthentication will NOT work on this port. Please switch to http://localhost:3000 now!";
    console.warn(msg);
    // Show a prominent warning if on the login page
    if (document.body.classList.contains('login-page')) {
        const warnDiv = document.createElement('div');
        warnDiv.style.cssText = "position:fixed; top:0; left:0; width:100%; background:red; color:white; padding:10px; text-align:center; z-index:9999; font-weight:bold;";
        warnDiv.textContent = msg;
        document.body.prepend(warnDiv);
    }
}

function switchTab(tab) {
    const loginTab = document.getElementById('tab-login');
    const registerTab = document.getElementById('tab-register');
    const submitBtn = document.getElementById('submit-btn');
    const loginOptions = document.getElementById('login-options');
    const authForm = document.getElementById('auth-form');
    const verifyForm = document.getElementById('verify-form');
    const resetForm = document.getElementById('reset-form');
    const socialLogin = document.querySelector('.social-login');
    const divider = document.querySelector('.divider');

    // Remove existing dynamic groups if present
    const existingNameGroup = document.getElementById('name-group');
    if (existingNameGroup) existingNameGroup.remove();

    const existingTermsGroup = document.getElementById('terms-group');
    if (existingTermsGroup) existingTermsGroup.remove();

    // Reset visibility
    authForm.style.display = 'block';
    verifyForm.style.display = 'none';
    resetForm.style.display = 'none';
    socialLogin.style.display = 'flex';
    divider.style.display = 'flex';
    document.querySelector('.tabs').style.display = 'flex';
    loginTab.classList.remove('active');
    registerTab.classList.remove('active');

    if (tab === 'login') {
        loginTab.classList.add('active');
        submitBtn.textContent = 'Login';
        loginOptions.style.display = 'flex';
    } else if (tab === 'register') {
        registerTab.classList.add('active');
        submitBtn.textContent = 'Create Account';
        loginOptions.style.display = 'none';

        // Add Name input group for registration
        const nameGroup = document.createElement('div');
        nameGroup.className = 'input-group';
        nameGroup.id = 'name-group';
        nameGroup.innerHTML = `
            <label for="name">Full Name</label>
            <input type="text" id="name" placeholder="Enter your full name" required>
        `;

        // Insert before email
        const emailGroup = authForm.querySelector('.input-group');
        authForm.insertBefore(nameGroup, emailGroup);

        // Add Terms and Conditions checkbox
        const termsGroup = document.createElement('div');
        termsGroup.className = 'options';
        termsGroup.id = 'terms-group';
        termsGroup.style.marginTop = '1rem';
        termsGroup.innerHTML = `
            <label class="remember">
                <input type="checkbox" id="terms-checkbox" required> I agree to the <a href="#" onclick="alert('Terms and Conditions:\\n1. Be honest in trading.\\n2. Respect other farmers.\\n3. Follow local laws.'); return false;" style="color: #228b22;">Terms & Conditions</a>
            </label>
        `;
        // Insert before the submit button
        const submitBtnContainer = document.getElementById('submit-btn');
        authForm.insertBefore(termsGroup, submitBtnContainer);
    }
}

// Mock Products Data (Empty initially)
let products = [];

const productsGrid = document.getElementById('products-grid');
const searchInput = document.getElementById('search-input');

// Function to render products
function renderProducts(productsToRender) {
    if (!productsGrid) return;

    productsGrid.innerHTML = ''; // Clear grid

    // Always add the "Add Product" card first
    const addCard = document.createElement('div');
    addCard.className = 'product-card add-product-card';
    addCard.onclick = () => alert('Add Product form coming soon!');
    addCard.innerHTML = `
        <div class="add-icon">+</div>
        <p>Add New Product</p>
    `;
    productsGrid.appendChild(addCard);

    productsToRender.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-img">${product.emoji}</div>
            <div class="product-info">
                <h4 class="product-title">${product.name}</h4>
                <p class="product-price">${product.price}</p>
                <button class="buy-btn" onclick="alert('Added ${product.name} to cart!')">Add to Cart</button>
            </div>
        `;
        productsGrid.appendChild(card);
    });
}

// Initial render
if (productsGrid) {
    renderProducts(products);
}

// Search functionality
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredProducts = products.filter(product =>
            product.name.toLowerCase().includes(searchTerm)
        );
        renderProducts(filteredProducts);
    });
}

// Authentication Form Handling
const authFormElement = document.getElementById('auth-form');
if (authFormElement) {
    authFormElement.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const isLogin = document.getElementById('tab-login').classList.contains('active');

        try {
            if (isLogin) {
                // Handle Login
                const res = await fetch('/api/login-step1', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await res.json();
                if (res.ok) {
                    alert('Login code sent! Please check your email.');
                    authFormElement.style.display = 'none';
                    document.querySelector('.tabs').style.display = 'none';
                    document.querySelector('.divider').style.display = 'none';
                    document.querySelector('.social-login').style.display = 'none';

                    const verifyFormElement = document.getElementById('verify-form');
                    if (verifyFormElement) verifyFormElement.style.display = 'block';

                    window.unverifiedEmail = email;
                    window.verifyMode = 'login';
                } else if (data.message.includes('verify your email first')) {
                    alert('You need to verify your account first. Opening verification box...');
                    authFormElement.style.display = 'none';
                    document.querySelector('.tabs').style.display = 'none';
                    document.querySelector('.divider').style.display = 'none';
                    document.querySelector('.social-login').style.display = 'none';

                    const verifyFormElement = document.getElementById('verify-form');
                    if (verifyFormElement) verifyFormElement.style.display = 'block';

                    window.unverifiedEmail = email;
                    window.verifyMode = 'register';
                } else {
                    alert('Login failed: ' + data.message);
                }
            } else {
                // Handle Registration
                const nameInput = document.getElementById('name');
                const name = nameInput ? nameInput.value : '';
                const res = await fetch('/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password })
                });

                const data = await res.json();
                if (res.ok) {
                    alert('Registration successful! Please check your email for the verification code.');
                    authFormElement.style.display = 'none';
                    document.querySelector('.tabs').style.display = 'none';
                    document.querySelector('.divider').style.display = 'none';
                    document.querySelector('.social-login').style.display = 'none';

                    const verifyFormElement = document.getElementById('verify-form');
                    if (verifyFormElement) verifyFormElement.style.display = 'block';

                    // Store email for verification
                    window.unverifiedEmail = email;
                    window.verifyMode = 'register';
                } else {
                    alert('Registration failed: ' + data.message);
                }
            }
        } catch (error) {
            console.error('Auth error:', error);
            alert('An error occurred: ' + error.message + "\n\n(Tip: Make sure you are using http://localhost:3000 and not port 5500)");
        }
    });
}

// --- Forgot Password Handling ---
const forgotLink = document.getElementById('forgot-link');
if (forgotLink) {
    forgotLink.addEventListener('click', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        if (!email) return alert('Please enter your email address first.');

        try {
            const res = await fetch('/api/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();
            if (res.ok) {
                alert('Reset code sent! Please check your email.');
                document.getElementById('auth-form').style.display = 'none';
                document.querySelector('.tabs').style.display = 'none';
                document.querySelector('.divider').style.display = 'none';
                document.querySelector('.social-login').style.display = 'none';

                document.getElementById('verify-form').style.display = 'block';
                window.unverifiedEmail = email;
                window.verifyMode = 'reset';
            } else {
                alert(data.message);
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
    });
}

// Verification Form Handling
const verifyFormElement = document.getElementById('verify-form');
if (verifyFormElement) {
    verifyFormElement.addEventListener('submit', async (e) => {
        e.preventDefault();
        const code = document.getElementById('verification-code').value;
        const email = window.unverifiedEmail || document.getElementById('email').value;

        if (window.verifyMode === 'reset') {
            // For reset, we just store the code and show the reset form
            // Actually, we could verify the code now, but let's just show the reset form
            // and verify it together with the new password on the backend.
            alert('Code confirmed! Please set your new password.');
            document.getElementById('verify-form').style.display = 'none';
            document.getElementById('reset-form').style.display = 'block';
            window.resetCode = code;
            return;
        }

        const endpoint = window.verifyMode === 'login' ? '/api/login-step2' : '/api/verify';

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code })
            });
            const data = await res.json();
            if (res.ok) {
                if (window.verifyMode === 'login') {
                    alert('Login successful!');
                    window.location.href = 'marketplace.html';
                } else {
                    alert('Email verified successfully! You can now log in.');
                    window.location.reload();
                }
            } else {
                alert('Verification failed: ' + data.message);
            }
        } catch (error) {
            console.error('Verify error:', error);
            alert('An error occurred during verification: ' + error.message);
        }
    });
}

// Reset Password Form Handling
const resetFormElement = document.getElementById('reset-form');
if (resetFormElement) {
    resetFormElement.addEventListener('submit', async (e) => {
        e.preventDefault();
        const password = document.getElementById('new-password').value;
        const confirm = document.getElementById('confirm-password').value;
        const email = window.unverifiedEmail;
        const code = window.resetCode;

        if (password !== confirm) return alert('Passwords do not match!');

        try {
            const res = await fetch('/api/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, code })
            });
            const data = await res.json();
            if (res.ok) {
                alert(data.message);
                window.location.reload();
            } else {
                alert(data.message);
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
    });
}
