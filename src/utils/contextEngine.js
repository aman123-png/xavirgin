

const redis = require("../utils/redisClient");

const knowledgeBase = [
    {
        text: "Xavirgin is offering a limited-time promotion: get a free website worth ₹3,999 tailored to your business, based on your business type, number of employees, and specific needs. Customers only need to purchase the domain to claim this offer."
    },
    {
        text: "Our free website offer includes a personalized consultation to understand your business, a 1-page fully responsive site, SEO-ready structure, and integration with AI tools to generate leads and improve customer engagement."
    },
    {
        text: "Eligibility for the free website offer depends on business size, type, and scope. We focus on startups, small businesses, and local enterprises that want a quick and effective digital launch without upfront cost. Domain purchase is required."
    },
    {
        text: "The free website offer is designed for fast turnaround. Xavirgin can deliver a complete site within 5 days for eligible businesses, helping them quickly go online, attract customers, and start generating leads."
    },
    {
        text: "Additional pages, advanced features, or ongoing support can be added to the free website package at flexible, affordable pricing. Xavirgin ensures that even the free offer provides scalable, high-quality, AI-ready websites."
    }
    ,
    {
        text: "Xavirgin is a forward-thinking technology company dedicated to empowering small businesses, startups, students, and underserved communities through AI-driven software, automation, and cloud solutions. We deliver innovative, scalable digital experiences that drive growth and keep brands future-ready."
    },
    {
        text: "Our custom mobile app development services create high-performance, user-friendly applications for iOS and Android, tailored to business needs. We specialize in cross-platform solutions using React Native and Flutter, ensuring seamless performance, security, and brand consistency."
    },
    {
        text: "Xavirgin's web development services focus on building responsive, SEO-optimized websites using modern frameworks like React, Angular, Vue.js, Node.js, Laravel, and Django. Our solutions prioritize scalability, performance, and exceptional user engagement."
    },
    {
        text: "We provide ERP solutions powered by platforms like Odoo, SAP, and custom integrations, streamlining operations with real-time inventory management, supply chain optimization, and financial reporting, reducing costs and boosting efficiency."
    },
    {
        text: "Our AI integration services include predictive analytics, machine learning models, recommendation engines, and natural language processing, seamlessly embedded into existing systems to enhance automation and decision-making."
    },
    {
        text: "Xavirgin’s chatbot development delivers intelligent, conversational interfaces for customer support, lead generation, and workflow automation, integrated with CRMs like Salesforce, HubSpot, and enterprise platforms, improving engagement and reducing operational costs."
    },
    {
        text: "Our custom software solutions are designed to address unique business challenges, offering scalability, robust security, and seamless integration with tools like ERPs, CRMs, and third-party APIs, ensuring long-term growth."
    },
    {
        text: "Our vision is to democratize technology by creating accessible, AI-powered solutions that foster innovation, inclusivity, and sustainable growth for businesses, communities, and individuals worldwide."
    },
    {
        text: "Xavirgin partners with startups, SMEs, and large enterprises, delivering scalable solutions from simple AI tools to complex enterprise-grade platforms, with a focus on measurable outcomes and long-term success."
    },
    {
        text: "Our tech stack includes cutting-edge technologies like React, React Native, Flutter, Laravel, Node.js, Python, Dart, Go, TensorFlow, and PyTorch, ensuring high-performance, modern applications tailored to client needs."
    },
    {
        text: "We offer flexible pricing plans—Starter, Exclusive, and Premium—designed to suit businesses of all sizes, with customized quotes based on project scope, from basic AI modules to comprehensive enterprise solutions."
    },
    {
        text: "Xavirgin’s AI solutions include advanced predictive analytics, personalized recommendation engines, RAG-based knowledge systems, and workflow automation, integrated into web, mobile, and enterprise applications for maximum impact."
    },
    {
        text: "Our portfolio includes diverse projects like e-commerce platforms for retail, analytics dashboards for data-driven insights, fitness tracking apps, last-mile delivery apps, AI-powered chatbots, and IoT-based smart solutions."
    },
    {
        text: "We provide comprehensive support with tiered plans: standard support for Starter, priority support for Exclusive, and dedicated consultancy for Premium, ensuring seamless post-launch operations and client satisfaction."
    },
    {
        text: "Xavirgin’s development process follows agile methodologies, with clear project roadmaps and timelines ranging from 2-4 weeks for simple integrations to 3-6 months for complex platforms, ensuring quality and predictability."
    },
    {
        text: "Our team excels in integrating AI into existing systems, CRMs, and ERPs, enabling intelligent automation, real-time insights, and minimal disruption during digital transformation."
    },
    {
        text: "Xavirgin has successfully collaborated with clients like Gandhibhavan (non-profit), Datavalley (education tech), and Carollia (retail), delivering impactful solutions across education, retail, healthcare, and technology sectors."
    },
    {
        text: "We offer educational courses and workshops for entrepreneurs and students, focusing on AI, cloud computing, and digital transformation, with hands-on training and real-world case studies to drive innovation."
    },
    {
        text: "Xavirgin provides cloud computing solutions using AWS, Azure, and Google Cloud, offering scalable infrastructure, data storage, and serverless computing for businesses seeking cost-effective digital transformation."
    },
    {
        text: "Our UI/UX design services create intuitive, visually stunning interfaces for web and mobile apps, prioritizing user engagement, accessibility, and brand alignment, using tools like Figma and Adobe XD."
    },
    {
        text: "Xavirgin has developed IoT solutions for smart homes, industrial automation, and healthcare, integrating connected devices with AI-driven analytics for real-time monitoring and insights."
    },
    {
        text: "We’ve been recognized for innovation, receiving the 'Emerging Tech Startup of the Year' award in 2024 and certifications in AI and cloud computing from industry leaders like AWS and Microsoft."
    },
    {
        text: "Xavirgin is committed to social impact, supporting underserved communities through tech education programs, free digital tools for non-profits, and initiatives to bridge the digital divide."
    },
    {
        text: "Our team comprises over 50 skilled professionals, including AI engineers, full-stack developers, UI/UX designers, and cloud architects, with expertise in delivering enterprise-grade solutions."
    },
    {
        text: "Xavirgin serves industries like retail, healthcare, education, logistics, and finance, tailoring solutions to meet sector-specific challenges and drive digital transformation."
    },
    {
        text: "For the latest updates, insights, and opportunities, follow Xavirgin on LinkedIn: https://www.linkedin.com/company/xavirgin-com."
    },
    {
        text: "For business inquiries, partnerships, or support, contact us via email at contact@xavirgin.com or visit our website at https://xavirgin.com for more details."
    },

    {
        text: "Founded in 2024, Xavirgin.com exists to empower small businesses in India to compete in the digital world by creating AI-powered, SEO-smart websites and tools at startup-friendly prices, helping businesses grow faster without breaking the bank."
    },
    {
        text: "Xavirgin's vision is to help small businesses get online fast with high-converting, AI-powered websites that attract customers and scale growth affordably, addressing challenges like tight budgets, tech overwhelm, and pressure to grow."
    },
    {
        text: "Xavirgin provides modern websites and AI tools designed for small businesses without big-agency price tags. Founded in 2024, it focuses on AI integration, SEO optimization, and scalable solutions to deliver leads, traffic, and measurable results. Unique features include AI-ready sites starting at ₹3,999, fast delivery in 5 days, and tech stack like Python, React, Node.js, AWS, TensorFlow, MongoDB, Docker, Jenkins, Flutter, and PostgreSQL."
    },
    {
        text: "Achievements include client successes like 40% revenue growth for Datavalley.in, 20% outreach boost for Gandhibhavan.org, and ROI in 6 weeks for Carollia.com. Certifications: AI-Certified Experts, AWS Partner, Google Cloud."
    },
    {
        text: "Portfolio example: Built modern Flutter website for Datavalley.in that streamlined client outreach and boosted engagement by 40% revenue growth."
    },
    {
        text: "Portfolio example: Launched website and AI chatbot using Flutter, React, Node.js for Gandhibhavan.org, increasing community engagement by 20%."
    },
    {
        text: "Portfolio example: Delivered full Odoo 17-powered online store for Carollia.com, making sales seamless with ROI in 6 weeks."
    },
    {
        text: "Pricing: Basic Plan (Most Chosen, for Startups): ₹3,999 + ₹8,999 AI Chatbot; includes 1-page static site, SEO-ready structure, AI Chatbot integration, VPS hosting (client’s choice), Google Analytics & basic tracking; additional pages ₹1,299 each."
    },
    {
        text: "Pricing: Premium Plan (for Enterprise): Custom Quote + ₹8,999 AI Chatbot; includes everything in Medium, iOS/Android apps, advanced AI chatbot with custom training, full lead automation & analytics dashboard, priority support & VPS maintenance (VPS setup included)."
    },
    {
        text: "Free Resources: 5 AI Strategies for Small Businesses (Download PDF), Top Online Mistakes to Avoid (Read Guide), How AI Chatbots Double Leads (Watch Video), SEO Tactics for Small Businesses (Get Guide)."
    },
    {
        text: "Free Course: Grow Your Business Online (5 modules on AI, SEO, digital tools; includes free AI Website Checklist). Limited spots available this month."
    },
    {
        text: "Contact Information: Email: contact@xavirgin.com; Phone: +91 7012545907; Kochi Office: Building 671, Kallamassery, Kochi, Kerala, India."
    },
    {
        text: "Development Process: 1. Choose Plan (Basic, Medium, Premium). 2. Quick Form & Personalized Consultation (free 15-minute). 3. Launch & Generate Leads in Days (5 days for Basic/Medium)."
    },
    {
        text: "FAQ: Websites live in 5 days (Basic/Medium) or 10-15 days (Premium); AI Chatbot ₹8,999 one-time + separate API fees; Upgrades possible with no downtime; Ongoing support in Medium/Premium; All sites SEO-optimized, mobile-friendly; Hosting options with AWS/Google Cloud."
    },
    {
        text: "You can find Xavirgin's latest updates, tech insights, and company news on our primary social media channel, LinkedIn. Follow us here: https://www.linkedin.com/company/xavirgin-com"
    },
    {
        text: "Xavirgin's portfolio showcases successful projects in e-commerce, education tech, and the non-profit sector, including Gandhibhavan, Datavalley, and Carollia. Check our resources section for direct links to our client project examples."
    }
];
const recentWorksClient = [
    'https://gandhibhavan.org', 'https://datavalley.in/', 'http://ejcomapny.xavirgin.com/index1.html'
]
const fallbackResponses = {
    google: "It seems you're asking about Google! Google is a global technology company known for its search engine, cloud services, and products like Android and Gmail. For more about what we do, visit our LinkedIn profile at https://www.linkedin.com/company/xavirgin-com",
    facebook: "Looks like you're curious about Facebook! It's a social media platform for connecting people and sharing content. Check out our latest updates on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    twitter: "You're asking about Twitter, right? It's a platform for real-time updates and conversations, now known as X. Learn more about our tech solutions on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    amazon: "Amazon is a global e-commerce and cloud computing giant, offering everything from online shopping to AWS services. Discover Xavirgin’s innovations on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    microsoft: "Microsoft is a tech leader known for Windows, Office, Azure, and more. For insights into Xavirgin’s services, visit our LinkedIn page: https://www.linkedin.com/company/xavirgin-com",
    apple: "Apple designs premium devices like iPhones, MacBooks, and innovative software. Explore Xavirgin’s mobile app solutions on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    netflix: "Netflix is a streaming service with movies, TV shows, and original content. Stay updated with Xavirgin’s digital solutions on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    instagram: "Instagram is a photo and video-sharing social platform, great for personal and business use. Connect with us on LinkedIn to learn about our web development: https://www.linkedin.com/company/xavirgin-com",
    linkedin: "LinkedIn is a professional networking platform for career growth and business connections. Follow Xavirgin on LinkedIn for the latest updates: https://www.linkedin.com/company/xavirgin-com",
    youtube: "YouTube is a global platform for sharing and watching videos. Check out Xavirgin’s tech innovations on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    tesla: "Tesla is known for electric vehicles and renewable energy solutions. Learn about Xavirgin’s IoT solutions on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    shopify: "Shopify is an e-commerce platform for building online stores. Discover Xavirgin’s e-commerce solutions on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    zoom: "Zoom is a video conferencing tool for remote meetings and collaboration. Explore Xavirgin’s enterprise solutions on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    slack: "Slack is a messaging platform for team collaboration and workflow integration. See how Xavirgin enhances automation on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    github: "GitHub is a platform for version control and collaborative coding. Visit our LinkedIn page to learn about Xavirgin’s custom software: https://www.linkedin.com/company/xavirgin-com",
    tiktok: "TikTok is a short-form video platform for creative content. Check out Xavirgin’s mobile app development on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    adobe: "Adobe offers creative software like Photoshop and Premiere Pro. Discover Xavirgin’s UI/UX design services on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    salesforce: "Salesforce is a leading CRM platform for managing customer relationships. Learn about Xavirgin’s CRM integrations on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    spotify: "Spotify is a music and podcast streaming service. Explore Xavirgin’s digital transformation services on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    oracle: "Oracle provides database and cloud solutions for enterprises. Connect with Xavirgin on LinkedIn to learn about our cloud offerings: https://www.linkedin.com/company/xavirgin-com",
    default: "Hmm, I’m not sure about that topic! I’m here to help with questions about Xavirgin’s services, like AI, mobile apps, web development, or cloud solutions. Visit our LinkedIn profile for more insights: https://www.linkedin.com/company/xavirgin-com"
};

const greetingResponses = [
    "Hey there! I'm Xavirgin's AI assistant, ready to dive into your questions about our AI solutions, apps, and more. What's on your mind? Check out our LinkedIn for updates: https://www.linkedin.com/company/xavirgin-com",
    "Hello! Excited to help with info on Xavirgin’s tech services. What’s up? Follow us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Yo! I’m here to answer your questions about Xavirgin’s innovations. What do you want to know? Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Howdy! I’m Xavirgin’s AI bot, eager to chat about our AI, mobile, and web solutions. Got a question? See more on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Hiya! Ready to explore Xavirgin’s tech offerings? Ask away and check our LinkedIn profile: https://www.linkedin.com/company/xavirgin-com",
    "Sup! I’m Xavirgin’s assistant, here for all your tech queries. What’s good? Follow us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "What’s up? I’m here to talk about Xavirgin’s AI and digital solutions. Ask me anything! Visit us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Greetings! I’m Xavirgin’s AI helper, ready to share insights on our services. What’s your question? Check our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Hi there! I’m your guide to Xavirgin’s tech world. What’s on your mind? See our latest on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Hello friend! I’m Xavirgin’s AI, here to answer your questions. What’s up? Follow us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Hey hey! Ready to explore Xavirgin’s AI and app solutions? Ask away! Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "What’s good? I’m Xavirgin’s AI assistant, here for your tech questions. Check our LinkedIn for more: https://www.linkedin.com/company/xavirgin-com",
    "How’s it going? I’m here to chat about Xavirgin’s innovations. What’s your question? See us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Yo yo! I’m Xavirgin’s AI bot, ready to help with your queries. What’s up? Follow our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Wassup! I’m here to dive into Xavirgin’s tech services. Ask me anything! Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Good day! I’m Xavirgin’s AI assistant, eager to answer your questions. What’s on your mind? Check our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Aloha! Ready to explore Xavirgin’s AI and digital solutions? Ask away! Follow us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Salutations! I’m here to help with Xavirgin’s tech offerings. What’s your question? See more on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "How are you? I’m Xavirgin’s AI, ready to chat about our services. What’s up? Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "What’s new? I’m here to answer questions about Xavirgin’s tech solutions. Ask away! Check our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Hi folks! I’m Xavirgin’s AI assistant, here for your tech queries. What’s good? Follow us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Hello folks! Ready to dive into Xavirgin’s AI and app solutions? Ask me anything! Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "What’s happening? I’m Xavirgin’s AI bot, here to help. What’s your question? See us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Good to see you! I’m here to talk Xavirgin’s tech services. Ask away! Follow our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "How’s it hangin’? I’m Xavirgin’s AI, ready for your questions. What’s up? Check our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Hi friend! I’m here to share info on Xavirgin’s solutions. What’s your query? Visit us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Heya! I’m Xavirgin’s AI assistant, eager to help. What’s on your mind? Follow our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "What’s cooking? I’m here to answer your Xavirgin questions. Ask away! See more on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Hello mate! I’m Xavirgin’s AI, ready to dive into your tech queries. What’s up? Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Hey buddy! I’m here to help with Xavirgin’s AI and digital solutions. What’s your question? Check our LinkedIn: https://www.linkedin.com/company/xavirgin-com"
];

const thankYouResponses = [
    "You’re very welcome! Got more questions about Xavirgin’s services? Check our LinkedIn for updates: https://www.linkedin.com/company/xavirgin-com",
    "Thanks for the love! Ready for more info on Xavirgin? Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Appreciate that! Want to explore Xavirgin’s tech solutions? Follow us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Cheers! Got another question? See what we’re up to on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thanks a bunch! Curious about Xavirgin’s AI offerings? Check our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "You’re too kind! More questions about our services? Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thank ya! Ready to dive into Xavirgin’s tech world? Follow us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Much appreciated! Want to know more about Xavirgin? See our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thanks so much! Got more to ask? Check out our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Gracias! Curious about Xavirgin’s solutions? Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thank you kindly! More questions? Follow our updates on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Many thanks! Ready for more Xavirgin info? Check our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Ta! Want to explore our tech services? See us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thanks heaps! Got another query? Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Appreciate you! Curious about Xavirgin’s AI? Follow us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thanks a ton! More questions about our services? Check our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thank you so much! Want to dive deeper? See our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Big thanks! Ready for more Xavirgin insights? Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thanks tons! Got more to ask? Follow us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Merci! Curious about our tech solutions? Check our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thank you very much! More questions? See our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Greatly appreciated! Want to know more? Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thanks a million! Ready for Xavirgin’s services? Follow us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "TY! Curious about our offerings? Check our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Appreciation received! More questions? See us on LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thanks for that! Want to explore Xavirgin? Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thank you tons! Got another query? Follow our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Super thankful! Ready for more info? Check our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Grateful for you! More questions about Xavirgin? See our LinkedIn: https://www.linkedin.com/company/xavirgin-com",
    "Thanks big time! Curious about our tech? Visit our LinkedIn: https://www.linkedin.com/company/xavirgin-com"
];

const greetings = ['hi', 'hello', 'hey', 'howdy', 'hiya', 'sup', 'yo', 'greetings', 'aloha', 'salutations', 'wassup', 'what’s up', 'what\'s up', 'how are you', 'how’s it going', 'how\'s it going', 'what’s new', 'what\'s new', 'what’s happening', 'what\'s happening', 'good to see you', 'how’s it hangin’', 'how\'s it hangin’', 'heya', 'what’s cooking', 'what\'s cooking', 'hello mate', 'hey buddy'];
const thankYouKeywords = ['thank', 'thanks', 'thx', 'ty', 'appreciate', 'grateful', 'cheers', 'ta', 'merci', 'gracias'];
const weightedKeywords = {
    ai: 3,
    chatbot: 3,
    "mobile app": 2,
    flutter: 2,
    react: 2,
    "react native": 2,
    web: 2,
    laravel: 1.5,
    angular: 1.5,
    vue: 1.5,
    nodejs: 2,
    python: 2,
    dart: 2,
    go: 1.5,
    cloud: 2,
    aws: 2,
    azure: 2,
    gcp: 2,
    docker: 1.5,
    tensorflow: 2,
    pytorch: 2,
    erp: 2,
    "free website": 3,
    "domain purchase": 2,
    crm: 2,
    "xavirgin": 3,
    seo: 2,
    "digital transformation": 2,
    "ai integration": 2,
    "machine learning": 2,
    "predictive analytics": 2,
    "recommendation engine": 2,
    "workflow automation": 2,
    "ui/ux": 1.5,
    "user experience": 1.5,
    "mobile solutions": 2,
    "web solutions": 2,
    "enterprise solutions": 2,
    startup: 1.5,
    scalability: 2,
    automation: 2,
    integration: 1.5,
    "real-time": 1.5,
    security: 2,
    portfolio: 2,
    "client project": 2,
    "past work": 2,
    linkedin: 3,
    "social media": 1.5
};
const MAX_CONTEXT_CHARS = 2000;
// Compute weighted relevance
function scoreWeightedRelevance(text, queryWords) {
    const lowerText = text.toLowerCase();
    let score = 0;

    queryWords.forEach(word => {
        const weight = weightedKeywords[word] || 1; // default weight 1
        if (lowerText.includes(word)) score += weight;
    });

    return score;
}

async function getContextForMessage(message, userInfoId, topN = 3) {
    const lower = message.toLowerCase().trim();

    // Fetch previous conversation context from Redis
    let previousContext = "";
    if (userInfoId) {
        // Tweak 3: Correct history retrieval to use the list key
        const chatList = await redis.lRange(`chat:${userInfoId}:history`, 0, -1);
        previousContext = chatList.map(entry => {
            try {
                const obj = JSON.parse(entry);
                return `User: ${obj.question}\nBot: ${obj.reply}`;
            } catch {
                return entry;
            }
            // Reverse the list so the most recent conversation is at the end of the context string
        }).reverse().join("\n\n");
    }

    // Handle greetings
    if (greetings.some(g => lower.includes(g)) || lower === '') {
        return greetingResponses[Math.floor(Math.random() * greetingResponses.length)];
    }

    // Handle thank you
    if (thankYouKeywords.some(t => lower.includes(t))) {
        return thankYouResponses[Math.floor(Math.random() * thankYouResponses.length)];
    }


    // Handle external fallback queries
    for (const key in fallbackResponses) {
        if (key !== 'default' && lower.includes(key)) {
            return fallbackResponses[key];
        }
    }

    // Vector-lite relevance scoring
    const queryWords = lower.split(/\s+/).filter(w => w.length > 2);
    const scored = knowledgeBase.map(item => ({
        text: item.text,
        score: scoreWeightedRelevance(item.text, queryWords)
    }))
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score);

    let kbContext = scored.length > 0
        ? scored.slice(0, topN).map(item => item.text).join("\n\n")
        : fallbackResponses.default;

    // Merge previous Redis context with new KB context
    let mergedContext = previousContext
        ? `PAST CONVERSATION:\n${previousContext}\n\nKNOWLEDGE BASE CONTEXT:\n${kbContext}`
        : `KNOWLEDGE BASE CONTEXT:\n${kbContext}`;

    // Truncate if too long for Gemini
    if (mergedContext.length > MAX_CONTEXT_CHARS) {
        mergedContext = mergedContext.slice(-MAX_CONTEXT_CHARS); // keep last part
    }

    return mergedContext;
}


module.exports = { getContextForMessage };