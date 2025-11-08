/**
 * Performance Optimization Service
 * Handles image optimization (WebP), lazy loading, and Core Web Vitals
 */

class PerformanceService {
    constructor() {
        this.imageCache = new Map();
        this.lazyObserver = null;
        this.performanceMetrics = {
            LCP: null,
            FID: null,
            CLS: null
        };
    }

    /**
     * Initialize performance monitoring and optimization
     */
    init() {
        this.setupLazyLoading();
        this.setupPerformanceMonitoring();
        this.optimizeImages();
    }

    /**
     * Setup Intersection Observer for lazy loading
     */
    setupLazyLoading() {
        const options = {
            root: null,
            rootMargin: '50px',
            threshold: 0.01
        };

        this.lazyObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.loadLazyImage(entry.target);
                    this.lazyObserver.unobserve(entry.target);
                }
            });
        }, options);

        // Observe all lazy-loadable images
        document.querySelectorAll('img[data-src], [data-bg-src]').forEach(el => {
            this.lazyObserver.observe(el);
        });
    }

    /**
     * Load lazy image with fade-in effect
     */
    loadLazyImage(element) {
        if (element.tagName === 'IMG') {
            const src = element.dataset.src;
            if (src) {
                element.onload = () => {
                    element.style.opacity = '0';
                    setTimeout(() => {
                        element.src = src;
                        element.style.transition = 'opacity 0.3s ease-in';
                        element.style.opacity = '1';
                    }, 0);
                    element.removeAttribute('data-src');
                };
                
                // Try WebP first, fallback to original
                const webpSrc = this.getWebPUrl(src);
                if (this.supportsWebP()) {
                    element.src = webpSrc;
                } else {
                    element.src = src;
                }
            }
        } else {
            const bgSrc = element.dataset.bgSrc;
            if (bgSrc) {
                const img = new Image();
                img.onload = () => {
                    element.style.backgroundImage = `url(${bgSrc})`;
                    element.removeAttribute('data-bg-src');
                };
                img.src = bgSrc;
            }
        }
    }

    /**
     * Check WebP support
     */
    supportsWebP() {
        if (typeof this._webpSupport === 'undefined') {
            const canvas = document.createElement('canvas');
            canvas.width = 1;
            canvas.height = 1;
            this._webpSupport = canvas.toDataURL('image/webp') !== canvas.toDataURL('image/png');
        }
        return this._webpSupport;
    }

    /**
     * Convert image URL to WebP format
     */
    getWebPUrl(url) {
        if (!url || url.includes('.webp')) return url;
        
        // For Supabase storage URLs
        if (url.includes('supabase')) {
            return url.replace(/\.(jpg|jpeg|png)(\?|$)/i, '.webp$2');
        }
        
        return url;
    }

    /**
     * Optimize all images on page
     */
    optimizeImages() {
        document.querySelectorAll('img:not([data-optimized])').forEach(img => {
            this.optimizeImage(img);
        });
    }

    /**
     * Optimize single image with lazy loading
     */
    optimizeImage(img) {
        if (!img.dataset.src && img.src) {
            img.dataset.src = img.src;
            img.src = this.getPlaceholder(img.naturalWidth || 300, img.naturalHeight || 300);
        }
        
        img.dataset.optimized = 'true';
        img.loading = 'lazy';
        
        this.lazyObserver?.observe(img);
    }

    /**
     * Generate low-quality placeholder
     */
    getPlaceholder(width = 300, height = 300) {
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(width, 10);
        canvas.height = Math.min(height, 10);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#f0f0f0';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return canvas.toDataURL();
    }

    /**
     * Setup Web Vitals monitoring
     */
    setupPerformanceMonitoring() {
        // Largest Contentful Paint
        if ('PerformanceObserver' in window) {
            try {
                const lcpObserver = new PerformanceObserver((entryList) => {
                    const entries = entryList.getEntries();
                    const lastEntry = entries[entries.length - 1];
                    this.performanceMetrics.LCP = lastEntry.renderTime || lastEntry.loadTime;
                });
                lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
            } catch (e) {
                console.log('LCP observer not supported');
            }

            // First Input Delay
            try {
                const fidObserver = new PerformanceObserver((entryList) => {
                    const entries = entryList.getEntries();
                    entries.forEach(entry => {
                        this.performanceMetrics.FID = entry.processingDuration;
                    });
                });
                fidObserver.observe({ entryTypes: ['first-input'] });
            } catch (e) {
                console.log('FID observer not supported');
            }

            // Cumulative Layout Shift
            try {
                const clsObserver = new PerformanceObserver((entryList) => {
                    const entries = entryList.getEntries();
                    entries.forEach(entry => {
                        if (!entry.hadRecentInput) {
                            this.performanceMetrics.CLS = (this.performanceMetrics.CLS || 0) + entry.value;
                        }
                    });
                });
                clsObserver.observe({ entryTypes: ['layout-shift'] });
            } catch (e) {
                console.log('CLS observer not supported');
            }
        }

        // Monitor Navigation Timing
        window.addEventListener('load', () => {
            setTimeout(() => this.logPerformanceMetrics(), 0);
        });
    }

    /**
     * Log performance metrics
     */
    logPerformanceMetrics() {
        const perfData = performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        const connectTime = perfData.responseEnd - perfData.requestStart;
        const renderTime = perfData.domComplete - perfData.domLoading;

        console.log('Performance Metrics:', {
            pageLoadTime: `${pageLoadTime}ms`,
            connectTime: `${connectTime}ms`,
            renderTime: `${renderTime}ms`,
            LCP: `${this.performanceMetrics.LCP || 'N/A'}ms`,
            FID: `${this.performanceMetrics.FID || 'N/A'}ms`,
            CLS: this.performanceMetrics.CLS || 0
        });
    }

    /**
     * Compress and optimize image URLs for storage
     */
    getOptimizedImageUrl(url, width = 400, quality = 85) {
        if (!url) return url;

        // For Supabase images, add transformation parameters
        if (url.includes('supabase')) {
            return `${url}?width=${width}&quality=${quality}`;
        }

        return url;
    }

    /**
     * Preload critical resources
     */
    preloadCriticalResources(urls = []) {
        urls.forEach(url => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'image';
            link.href = url;
            document.head.appendChild(link);
        });
    }

    /**
     * Prefetch non-critical resources
     */
    prefetchResources(urls = []) {
        urls.forEach(url => {
            const link = document.createElement('link');
            link.rel = 'prefetch';
            link.href = url;
            document.head.appendChild(link);
        });
    }

    /**
     * Minify HTML strings
     */
    minifyHTML(html) {
        return html
            .replace(/>\s+</g, '><')
            .replace(/\s+/g, ' ')
            .trim();
    }

    /**
     * Debounce function for scroll/resize events
     */
    debounce(func, delay = 300) {
        let timeoutId;
        return (...args) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(this, args), delay);
        };
    }

    /**
     * Throttle function for scroll events
     */
    throttle(func, limit = 300) {
        let inThrottle;
        return (...args) => {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Unobserve all lazy images
     */
    cleanup() {
        if (this.lazyObserver) {
            this.lazyObserver.disconnect();
        }
    }

    /**
     * Get Lighthouse score estimation
     */
    estimateLighthouseScore() {
        const perfData = performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        
        // Simple estimation based on load time
        if (pageLoadTime < 2000) return 90;
        if (pageLoadTime < 3000) return 85;
        if (pageLoadTime < 4000) return 75;
        return 65;
    }
}

// Singleton instance
const performanceService = new PerformanceService();

// Auto-initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => performanceService.init());
} else {
    performanceService.init();
}

export { performanceService };
