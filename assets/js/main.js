// --- GLOBAL CONFIGURATION ---
const MAIN_CONFIG = {
    // BASE_URL: 'https://api.xavirgin.com',
    BASE_URL: 'http://127.0.0.1:6050',

    // API Endpoints for Direct Form Submissions
    FORM_ENDPOINTS: {
        SUBSCRIPTION: '/api/forms/subscription',
        COURSE_ENQUIRY: '/api/forms/course-enquiry',
        FORM_COLLECTION: '/api/forms/form-collection',
    },
    AUTH_ENDPOINT: '/api/auth/init-session', // NEW: Session Initialization Endpoint

    // Local Storage Keys
    STORAGE_KEYS: {
        POPUP_CLOSED_TIMESTAMP: 'xavirgin_popup_closed_at',
        // USER_INFO_ID is still used locally for continuity but less critical for server auth
        USER_INFO_ID: 'xavirgin_user_id',
    },
    POPUP_COOLDOWN_MINUTES: 5,
    CLIENT_AUTH_COOKIE_NAME: 'client_auth_id', // Name of the secure cookie
};
// ------------------------------------------

// --- UTILITY & API FUNCTIONS ---

/**
 * Checks if a specific cookie exists by name.
 * Since 'client_auth_id' is HTTP-Only, we can only check for its presence in the document.cookie string.
 * @param {string} name The cookie name to check.
 * @returns {boolean} True if the cookie name is found in document.cookie.
 */
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    return parts.length === 2;
}


/**
 * Executes a fetch call to the backend API.
 * This function no longer explicitly includes the Client ID header; the browser automatically
 * attaches the 'client_auth_id' HTTP-Only cookie.
 * * @param {string} routePath The route suffix (e.g., '/api/forms/subscription').
 * @param {object} payload The data to send.
 * @returns {Promise<object>} The JSON response body.
 */
async function apiCall(routePath, payload) {
    const endpoint = MAIN_CONFIG.BASE_URL + routePath;
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                // 🛑 client-id header REMOVED. Auth is handled by HTTP-Only Cookie.
            },
            credentials: 'include', // Required to send cookies in cross-origin requests
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            // Check for 403 (Forbidden) indicating missing/invalid client_auth_id
            if (response.status === 403 || response.status === 401) {
                console.error("Authentication required or expired. Attempting to re-initialize session.");
                // We rely on the initial checkAndInitializeSession() to handle this.
            }
            throw new Error(`API call failed with status: ${response.status}`);
        }

        return await response.json();

    } catch (error) {
        console.error("API Error:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Submits data to a specific form route.
 * @param {string} formType The key from MAIN_CONFIG.FORM_ENDPOINTS (e.g., 'SUBSCRIPTION').
 * @param {object} formData The data to submit.
 */
async function submitDirectForm(formType, formData) {
    const path = MAIN_CONFIG.FORM_ENDPOINTS[formType];
    if (!path) {
        console.error(`Unknown form type: ${formType}`);
        return { success: false, error: "Invalid form type" };
    }

    // Payload relies on the server to read client_auth_id from the cookie
    const payload = {
        ...formData,
        // Keep userInfoId for local continuity
        userInfoId: localStorage.getItem(MAIN_CONFIG.STORAGE_KEYS.USER_INFO_ID) || 'anonymous_user',
        // 🛑 REMOVED clientId from payload
    };

    const result = await apiCall(path, payload);
    return result;
}

/**
 * NEW LOGIC: Checks for the client_auth_id cookie. If missing, calls the 
 * /api/auth/init-session endpoint to establish a new session and set the cookie.
 */
async function checkAndInitializeSession() {
    console.log(getCookie(MAIN_CONFIG.CLIENT_AUTH_COOKIE_NAME));
    if (getCookie(MAIN_CONFIG.CLIENT_AUTH_COOKIE_NAME)) {
        console.log("Client session ID found. Proceeding with authenticated API calls.");
        return true;
    }

    console.log("Client session ID missing. Initiating new secure session...");

    try {
        const response = await fetch(MAIN_CONFIG.BASE_URL + MAIN_CONFIG.AUTH_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include', // Important for receiving the Set-Cookie header
        });

        if (!response.ok) {
            throw new Error('Failed to initialize session. Status: ' + response.status);
        }
        const data = await response.json();
        console.log("New client session successfully initialized:", data.clientId);
        return true;

    } catch (error) {
        console.error("Session Initialization Failed:", error.message);
        // Fallback: Use a message box for critical errors
        // Swal is assumed to be available globally here.
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                icon: 'error',
                title: 'Session Error',
                text: 'Could not establish a secure connection. Please refresh the page.',
                confirmButtonColor: '#d33',
            });
        }
        return false;
    }
}

async function loadAiNews() {
    const container = document.getElementById('ai-news-container');
    if (!container) return; // Do nothing if the container isn't on the page

    const newsJsonPath = '/assets/data/ai-news.json';

    // Helper function to shuffle an array (Fisher-Yates algorithm)
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            // Pick a random remaining element
            const j = Math.floor(Math.random() * (i + 1));
            // Swap it with the current element
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    try {
        const response = await fetch(newsJsonPath, { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`File not found: ${response.status}`);
        }
        const newsItems = await response.json();

        if (!newsItems || newsItems.length === 0) {
            container.innerHTML = '<p class="text-center col-span-3">No news articles found. Please check back later.</p>';
            return;
        }

        // 1. 💡 Shuffle the entire array randomly
        const shuffledNews = shuffleArray(newsItems);

        // 2. Select the first 15 items from the shuffled array
        const selectedItems = shuffledNews.slice(0, 15);

        // Clear the loading skeletons
        container.innerHTML = '';

        // Display the randomly selected 15 articles
        selectedItems.forEach(item => {
            const seed = encodeURIComponent(item.title.slice(0, 15).trim());
            const defaultImage = `https://picsum.photos/seed/${seed}/200/300`;
            const imageUrl = item.imageUrl ? item.imageUrl : defaultImage;

            // Format the date
            const pubDate = new Date(item.pubDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            const cardHtml = `
                <div class="resource-card bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow flex flex-col">
                    <img src="${imageUrl}" alt="News Image" class="w-full h-40 object-cover rounded mb-4" onerror="this.src='${defaultImage}'">
                    <p class="text-xs font-medium text-primary mb-2">${item.source}</p>
                    <h3 class="font-bold text-xl mb-2 flex-grow">${item.title}</h3>
                    <p class="text-sm text-gray-600 mb-4">${item.snippet}</p>
                    <div class="mt-auto flex justify-between items-center">
                        <span class="text-xs text-gray-500">${pubDate}</span>
                        <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="text-primary font-medium">Read More →</a>
                    </div>
                </div>
            `;
            container.innerHTML += cardHtml;
        });

    } catch (error) {
        console.error('Failed to load AI news:', error);
        // Clear loaders and show an error
        container.innerHTML = '<p class="text-center col-span-3 text-red-500">Could not load AI news at this time.</p>';
    }
}
// --- INITIALIZATION AND MAIN HANDLER ---

document.addEventListener('DOMContentLoaded', async function () {

    // 🛑 1. SESSION INITIALIZATION (MUST BE FIRST)
    // Wait for session to initialize before attempting API calls
    await checkAndInitializeSession();


    // --- SETUP USER ID (Legacy Local Storage ID) ---
    if (!localStorage.getItem(MAIN_CONFIG.STORAGE_KEYS.USER_INFO_ID)) {
        localStorage.setItem(MAIN_CONFIG.STORAGE_KEYS.USER_INFO_ID, `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`);
    }

    loadAiNews();

    // --- REMAINDER OF APPLICATION LOGIC ---

    feather.replace();

    // 2. Vanta.js background for hero
    if (document.getElementById("vanta-bg")) {
        VANTA.GLOBE({
            el: "#vanta-bg",
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.00,
            minWidth: 200.00,
            scale: 1.00,
            scaleMobile: 1.00,
            color: 0x00a676,
            backgroundColor: 0x0
        });
    }

    // 3. Intersection Observer for animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('section').forEach(section => {
        observer.observe(section);
    });

    // 4. Mobile menu toggle
    const menuButton = document.querySelector('[aria-controls="mobile-menu"]');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuButton && mobileMenu) {
        menuButton.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }


    // 5. Accordion functionality for FAQ
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const content = header.nextElementSibling;
            const isActive = content.classList.toggle('active');
            // Assuming feather icons are available
            if (typeof feather !== 'undefined') {
                header.querySelector('.accordion-icon').innerHTML = isActive ? feather.icons['minus'].toSvg() : feather.icons['plus'].toSvg();
            }
        });
    });

    // 6. Back to Top button visibility
    const backToTop = document.getElementById('backToTop');
    window.addEventListener('scroll', () => {
        if (backToTop) {
            if (window.scrollY > 300) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        }
    });


    // 7. General Contact Form Submission (Direct Form)
    const contactForm = document.getElementById('contact-form');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // 🛑 SESSION CHECK: Ensure cookie is present before API call
            if (!getCookie(MAIN_CONFIG.CLIENT_AUTH_COOKIE_NAME)) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Session Required',
                    text: 'Please wait a moment for the session to load, or refresh the page.',
                    confirmButtonColor: '#3085d6',
                });
                return;
            }

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const businessSize = document.getElementById('business-size').value.trim();
            const painPoint = document.getElementById('pain-point').value.trim();

            // Basic Validation
            if (!name || !email || !businessSize || !painPoint) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Incomplete Form',
                    text: 'Please fill out all fields before submitting.',
                    confirmButtonColor: '#3085d6',
                });
                return;
            }

            // Email format check
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
                Swal.fire({
                    icon: 'error',
                    title: 'Invalid Email',
                    text: 'Please enter a valid email address.',
                    confirmButtonColor: '#d33',
                });
                return;
            }
            // Validate 10-digit mobile number (India format)
            const phonePattern = /^[6-9]\d{9}$/;
            if (!phonePattern.test(phone)) {
                Swal.fire({
                    icon: 'error',
                    title: 'Invalid Mobile Number',
                    text: 'Please enter a valid 10-digit mobile number.',
                    confirmButtonColor: '#d33',
                });
                return;
            }
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;

            // Show loading spinner
            submitBtn.innerHTML = `
            <svg class="animate-spin h-5 w-5 mr-2 inline-block text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
            Sending...
        `;
            submitBtn.disabled = true;
            submitBtn.classList.add('opacity-70', 'cursor-not-allowed');

            try {
                const formData = {
                    name,
                    email,
                    phone,
                    businessSize,
                    painPoint
                };

                const result = await submitDirectForm('FORM_COLLECTION', {
                    formName: "Website Contact Form",
                    formData,
                    userInfoId: localStorage.getItem(MAIN_CONFIG.STORAGE_KEYS.USER_INFO_ID) || "anonymous",
                    // clientId is now implicitly handled by cookie
                });

                if (result.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Thank You!',
                        text: 'Your submission was successful. Our team will contact you shortly.',
                        confirmButtonColor: '#3085d6',
                    });
                    contactForm.reset();
                } else {
                    const errorMessage =
                        result.error === 'This email has already been received.'
                            ? 'You’ve already submitted this form using this email.'
                            : result.error || 'Please try again later.';

                    Swal.fire({
                        icon: result.error === 'This email has already been received.' ? 'warning' : 'error',
                        title: result.error === 'This email has already been received.' ? 'Duplicate Submission' : 'Submission Failed',
                        text: errorMessage,
                        confirmButtonColor: result.error === 'This email has already been received.' ? '#f39c12' : '#d33',
                    });
                }

            } catch (error) {
                console.error(error);
                Swal.fire({
                    icon: 'error',
                    title: 'Network Error',
                    text: 'Unable to reach the server. Please try again later.',
                    confirmButtonColor: '#d33',
                });
            } finally {
                // Restore button state
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                submitBtn.classList.remove('opacity-70', 'cursor-not-allowed');
            }
        });
    }


    // 10. Subscription Form Submission
    const subscriptionInput = document.getElementById('subscrptionInput');
    const subscriptionBtn = document.getElementById('subscrptionBtn');

    if (subscriptionInput && subscriptionBtn) {
        subscriptionBtn.addEventListener('click', async (e) => {
            e.preventDefault();

            // 🛑 SESSION CHECK: Ensure cookie is present before API call
            if (!getCookie(MAIN_CONFIG.CLIENT_AUTH_COOKIE_NAME)) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Session Required',
                    text: 'Please wait a moment for the session to load, or refresh the page.',
                    confirmButtonColor: '#3085d6',
                });
                return;
            }

            const email = subscriptionInput.value.trim();

            // Validation: required and valid email
            if (!email) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Missing Email',
                    text: 'Please enter your email address before subscribing.',
                    confirmButtonColor: '#3085d6',
                });
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
                Swal.fire({
                    icon: 'error',
                    title: 'Invalid Email',
                    text: 'Please enter a valid email address.',
                    confirmButtonColor: '#d33',
                });
                return;
            }

            // Disable button while sending
            const originalContent = subscriptionBtn.innerHTML;
            subscriptionBtn.innerHTML = `
            <svg class="animate-spin h-5 w-5 text-white mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
        `;
            subscriptionBtn.disabled = true;
            subscriptionBtn.classList.add('opacity-70', 'cursor-not-allowed');

            try {
                const result = await submitDirectForm('SUBSCRIPTION', {
                    email,
                    source: 'Website Subscription',
                    userInfoId: localStorage.getItem(MAIN_CONFIG.STORAGE_KEYS.USER_INFO_ID) || 'anonymous',
                    // clientId is now implicitly handled by cookie
                });
                if (result.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Subscribed!',
                        text: 'Thank you for subscribing. You’ll receive updates soon.',
                        confirmButtonColor: '#3085d6',
                    });
                    subscriptionInput.value = '';
                } else {
                    const errorMessage =
                        result.error === 'This email has already been received.'
                            ? 'This email is already subscribed or submitted on our forms.'
                            : result.error || 'Something went wrong. Please try again.';

                    Swal.fire({
                        icon: result.error === 'This email has already been received.' ? 'warning' : 'error',
                        title: result.error === 'This email has already been received.' ? 'Duplicate Email' : 'Subscription Failed',
                        text: errorMessage,
                        confirmButtonColor: result.error === 'This email has already been received.' ? '#f39c12' : '#d33',
                    });
                }

            } catch (error) {
                console.error(error);
                Swal.fire({
                    icon: 'error',
                    title: 'Network Error',
                    text: 'Unable to reach the server. Please try again later.',
                    confirmButtonColor: '#d33',
                });
            } finally {
                // Restore button
                subscriptionBtn.innerHTML = originalContent;
                subscriptionBtn.disabled = false;
                subscriptionBtn.classList.remove('opacity-70', 'cursor-not-allowed');
            }
        });
    }


    const courseForm = document.getElementById('courseEnquiryForm');
    if (courseForm) {
        courseForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // 🛑 SESSION CHECK: Ensure cookie is present before API call
            if (!getCookie(MAIN_CONFIG.CLIENT_AUTH_COOKIE_NAME)) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Session Required',
                    text: 'Please wait a moment for the session to load, or refresh the page.',
                    confirmButtonColor: '#3085d6',
                });
                return;
            }

            // Gather form data
            const name = document.getElementById('ce-name').value.trim();
            const email = document.getElementById('ce-email').value.trim();
            const phone = document.getElementById('ce-phone').value.trim();
            const course = document.getElementById('ce-course').value;
            const message = document.getElementById('ce-message').value.trim();

            // Basic validation
            if (!name || !email || !phone || !course) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Incomplete Form',
                    text: 'Please fill out all required fields before submitting.',
                    confirmButtonColor: '#3085d6',
                });
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
                Swal.fire({
                    icon: 'error',
                    title: 'Invalid Email',
                    text: 'Please enter a valid email address.',
                    confirmButtonColor: '#d33',
                });
                return;
            }
            // Validate 10-digit mobile number (India format)
            const phonePattern = /^[6-9]\d{9}$/;
            if (!phonePattern.test(phone)) {
                Swal.fire({
                    icon: 'error',
                    title: 'Invalid Mobile Number',
                    text: 'Please enter a valid 10-digit mobile number.',
                    confirmButtonColor: '#d33',
                });
                return;
            }
            const submitBtn = courseForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;

            // Show loading state
            submitBtn.innerHTML = `
                <svg class="animate-spin h-5 w-5 mr-2 inline-block text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                </svg>
                Sending...
            `;
            submitBtn.disabled = true;
            submitBtn.classList.add('opacity-70', 'cursor-not-allowed');

            try {
                const payload = {
                    name,
                    email,
                    phone,
                    course,
                    message,

                };

                const result = await submitDirectForm('COURSE_ENQUIRY', payload);

                if (result.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Thank You!',
                        text: 'Your course enquiry was successfully submitted. Our advisors will contact you shortly.',
                        confirmButtonColor: '#3085d6',
                    });
                    courseForm.reset();
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Submission Failed',
                        text: result.error || 'Please try again later.',
                        confirmButtonColor: '#d33',
                    });
                }

            } catch (error) {
                console.error(error);
                Swal.fire({
                    icon: 'error',
                    title: 'Network Error',
                    text: 'Unable to reach the server. Please try again later.',
                    confirmButtonColor: '#d33',
                });
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                submitBtn.classList.remove('opacity-70', 'cursor-not-allowed');
            }
        });
    }

    if (typeof initializeChatbot === 'function') {
        initializeChatbot();
    }
});