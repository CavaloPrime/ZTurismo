// ========================================
// ZTurismo - Performance Optimizations
// Core performance features from roadmap implementation
// ========================================

const performance = {
    // Lazy Loading for Images
    lazyLoading: {
        observer: null,
        loadedImages: new Set(),
        
        init() {
            if ('IntersectionObserver' in window) {
                this.observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            this.loadImage(entry.target);
                            this.observer.unobserve(entry.target);
                        }
                    });
                }, {
                    rootMargin: '50px 0px',
                    threshold: 0.1
                });
                
                // Observe all lazy images
                document.querySelectorAll('img[data-src]').forEach(img => {
                    this.observer.observe(img);
                });
            } else {
                // Fallback for older browsers
                this.loadAllImages();
            }
        },
        
        loadImage(img) {
            const src = img.dataset.src;
            if (!src || this.loadedImages.has(src)) return;
            
            // Add loading state
            img.classList.add('loading');
            img.classList.remove('loaded', 'error');
            
            // Create new image to preload
            const newImg = new Image();
            
            newImg.onload = () => {
                img.src = src;
                img.classList.remove('loading');
                img.classList.add('loaded');
                this.loadedImages.add(src);
                
                // Animate image load
                img.style.animation = 'fadeIn 0.3s ease-out';
            };
            
            newImg.onerror = () => {
                img.classList.remove('loading');
                img.classList.add('error');
                img.src = 'images/placeholder-error.jpg';
                console.warn('Failed to load image:', src);
            };
            
            newImg.src = src;
        },
        
        loadAllImages() {
            document.querySelectorAll('img[data-src]').forEach(img => {
                this.loadImage(img);
            });
        },
        
        // Add new image to lazy loading
        observe(img) {
            if (this.observer) {
                this.observer.observe(img);
            } else {
                this.loadImage(img);
            }
        }
    },
    
    // Image Optimization
    imageOptimizer: {
        async compress(file, maxWidth = 1200, quality = 0.8) {
            return new Promise((resolve) => {
                const reader = new FileReader();
                
                reader.onload = (e) => {
                    const img = new Image();
                    
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        let width = img.width;
                        let height = img.height;
                        
                        // Calculate new dimensions
                        if (width > maxWidth) {
                            height = (height * maxWidth) / width;
                            width = maxWidth;
                        }
                        
                        canvas.width = width;
                        canvas.height = height;
                        
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0, width, height);
                        
                        canvas.toBlob(
                            (blob) => {
                                resolve(blob);
                            },
                            'image/jpeg',
                            quality
                        );
                    };
                    
                    img.src = e.target.result;
                };
                
                reader.readAsDataURL(file);
            });
        },
        
        async createResponsiveSizes(file) {
            const sizes = {
                thumbnail: await this.compress(file, 150, 0.7),
                medium: await this.compress(file, 600, 0.8),
                large: await this.compress(file, 1200, 0.85)
            };
            
            return sizes;
        },
        
        generateSrcset(baseUrl, sizes) {
            return Object.entries(sizes)
                .map(([size, width]) => `${baseUrl}?size=${size} ${width}w`)
                .join(', ');
        }
    },
    
    // Caching System
    cache: {
        storage: new Map(),
        
        set(key, data, ttl = 300000) { // 5 minutes default TTL
            this.storage.set(key, {
                data,
                expires: Date.now() + ttl
            });
        },
        
        get(key) {
            const item = this.storage.get(key);
            if (!item) return null;
            
            if (Date.now() > item.expires) {
                this.storage.delete(key);
                return null;
            }
            
            return item.data;
        },
        
        // Cache API responses
        async cachedFetch(url, options = {}, ttl = 300000) {
            const cacheKey = `fetch:${url}:${JSON.stringify(options)}`;
            const cached = this.get(cacheKey);
            
            if (cached) {
                console.log('Cache hit:', url);
                return cached;
            }
            
            console.log('Cache miss:', url);
            try {
                const response = await fetch(url, options);
                const data = await response.json();
                
                this.set(cacheKey, data, ttl);
                return data;
            } catch (error) {
                console.error('Fetch error:', error);
                throw error;
            }
        },
        
        clear() {
            this.storage.clear();
        },
        
        // Cleanup expired entries
        cleanup() {
            const now = Date.now();
            for (const [key, item] of this.storage.entries()) {
                if (now > item.expires) {
                    this.storage.delete(key);
                }
            }
        }
    },
    
    // Performance Monitoring
    monitor: {
        vitals: {},
        measurements: [],
        
        init() {
            this.measureCoreWebVitals();
            this.measurePageLoad();
            this.measureUserInteractions();
        },
        
        measureCoreWebVitals() {
            // Largest Contentful Paint (LCP)
            if ('PerformanceObserver' in window) {
                new PerformanceObserver((entryList) => {
                    const entries = entryList.getEntries();
                    const lastEntry = entries[entries.length - 1];
                    this.vitals.lcp = lastEntry.renderTime || lastEntry.loadTime;
                    console.log('LCP:', this.vitals.lcp);
                }).observe({ entryTypes: ['largest-contentful-paint'] });
                
                // First Input Delay (FID)
                new PerformanceObserver((entryList) => {
                    const entries = entryList.getEntries();
                    entries.forEach(entry => {
                        this.vitals.fid = entry.processingStart - entry.startTime;
                        console.log('FID:', this.vitals.fid);
                    });
                }).observe({ entryTypes: ['first-input'] });
                
                // Cumulative Layout Shift (CLS)
                let clsValue = 0;
                new PerformanceObserver((entryList) => {
                    const entries = entryList.getEntries();
                    entries.forEach(entry => {
                        if (!entry.hadRecentInput) {
                            clsValue += entry.value;
                            this.vitals.cls = clsValue;
                        }
                    });
                }).observe({ entryTypes: ['layout-shift'] });
            }
        },
        
        measurePageLoad() {
            window.addEventListener('load', () => {
                const nav = performance.timing;
                const loadTime = nav.loadEventEnd - nav.navigationStart;
                const domReady = nav.domContentLoadedEventEnd - nav.navigationStart;
                
                console.log('Page Load Time:', loadTime + 'ms');
                console.log('DOM Ready Time:', domReady + 'ms');
                
                this.measurements.push({
                    type: 'page_load',
                    loadTime,
                    domReady,
                    timestamp: new Date().toISOString()
                });
                
                this.storeMeasurements();
            });
        },
        
        measureUserInteractions() {
            const measureInteraction = (eventName) => {
                const startTime = performance.now();
                
                return () => {
                    const endTime = performance.now();
                    const duration = endTime - startTime;
                    
                    this.measurements.push({
                        type: 'interaction',
                        eventName,
                        duration,
                        timestamp: new Date().toISOString()
                    });
                    
                    if (duration > 100) {
                        console.warn(`Slow interaction detected: ${eventName} took ${duration}ms`);
                    }
                };
            };
            
            // Measure common interactions
            document.addEventListener('click', measureInteraction('click'));
            document.addEventListener('scroll', measureInteraction('scroll'));
        },
        
        getReport() {
            return {
                vitals: this.vitals,
                measurements: this.measurements.slice(-10), // Last 10 measurements
                summary: this.getSummary()
            };
        },
        
        getSummary() {
            const loadMeasurements = this.measurements.filter(m => m.type === 'page_load');
            if (loadMeasurements.length === 0) return null;
            
            const avgLoadTime = loadMeasurements.reduce((sum, m) => sum + m.loadTime, 0) / loadMeasurements.length;
            
            return {
                avgLoadTime: Math.round(avgLoadTime),
                lcp: this.vitals.lcp ? Math.round(this.vitals.lcp) : null,
                fid: this.vitals.fid ? Math.round(this.vitals.fid) : null,
                cls: this.vitals.cls ? parseFloat(this.vitals.cls.toFixed(3)) : null,
                grade: this.calculateGrade()
            };
        },
        
        calculateGrade() {
            const lcp = this.vitals.lcp || 0;
            const fid = this.vitals.fid || 0;
            const cls = this.vitals.cls || 0;
            
            let score = 0;
            if (lcp < 2500) score += 33;
            if (fid < 100) score += 33;
            if (cls < 0.1) score += 34;
            
            if (score >= 90) return 'A';
            if (score >= 80) return 'B';
            if (score >= 70) return 'C';
            if (score >= 60) return 'D';
            return 'F';
        },
        
        storeMeasurements() {
            storage.set('performanceMeasurements', this.measurements.slice(-50));
        }
    },
    
    // Resource Optimization
    resources: {
        loadedScripts: new Set(),
        loadedStyles: new Set(),
        
        async loadScript(src, async = true, defer = true) {
            if (this.loadedScripts.has(src)) return;
            
            return new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = src;
                script.async = async;
                script.defer = defer;
                
                script.onload = () => {
                    this.loadedScripts.add(src);
                    resolve();
                };
                
                script.onerror = reject;
                document.head.appendChild(script);
            });
        },
        
        async loadStyle(href) {
            if (this.loadedStyles.has(href)) return;
            
            return new Promise((resolve, reject) => {
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = href;
                
                link.onload = () => {
                    this.loadedStyles.add(href);
                    resolve();
                };
                
                link.onerror = reject;
                document.head.appendChild(link);
            });
        },
        
        // Preload critical resources
        preloadCriticalResources() {
            const criticalResources = [
                { href: 'styles.css', as: 'style' },
                { href: 'utils.js', as: 'script' },
                { href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css', as: 'style' }
            ];
            
            criticalResources.forEach(resource => {
                const link = document.createElement('link');
                link.rel = 'preload';
                link.href = resource.href;
                link.as = resource.as;
                document.head.appendChild(link);
            });
        }
    },
    
    // Debouncing for better performance
    debounce(func, wait = 300) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Throttling for scroll events
    throttle(func, limit = 100) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // Initialize all performance features
    init() {
        // Initialize lazy loading
        this.lazyLoading.init();
        
        // Initialize monitoring
        this.monitor.init();
        
        // Preload critical resources
        this.resources.preloadCriticalResources();
        
        // Setup periodic cache cleanup
        setInterval(() => {
            this.cache.cleanup();
        }, 60000); // Clean every minute
        
        // Log performance grade when page is fully loaded
        window.addEventListener('load', () => {
            setTimeout(() => {
                const report = this.monitor.getReport();
                if (report.summary) {
                    console.log(`Performance Grade: ${report.summary.grade}`);
                    console.log('Performance Report:', report.summary);
                }
            }, 2000);
        });
    }
};

// Virtual Scrolling for large lists
const virtualScroll = {
    init(container, itemHeight, renderItem, totalItems) {
        const visibleItems = Math.ceil(container.clientHeight / itemHeight) + 2;
        let scrollTop = 0;
        let startIndex = 0;
        
        const render = () => {
            startIndex = Math.floor(scrollTop / itemHeight);
            const endIndex = Math.min(startIndex + visibleItems, totalItems);
            
            // Clear container
            container.innerHTML = '';
            
            // Add top spacer
            const topSpacer = document.createElement('div');
            topSpacer.style.height = `${startIndex * itemHeight}px`;
            container.appendChild(topSpacer);
            
            // Render visible items
            for (let i = startIndex; i < endIndex; i++) {
                const item = renderItem(i);
                item.style.position = 'absolute';
                item.style.top = `${i * itemHeight}px`;
                item.style.width = '100%';
                container.appendChild(item);
            }
            
            // Add bottom spacer
            const bottomSpacer = document.createElement('div');
            bottomSpacer.style.height = `${(totalItems - endIndex) * itemHeight}px`;
            container.appendChild(bottomSpacer);
        };
        
        container.addEventListener('scroll', performance.throttle(() => {
            scrollTop = container.scrollTop;
            requestAnimationFrame(render);
        }, 50));
        
        // Initial render
        render();
        
        return {
            updateTotalItems: (newTotal) => {
                totalItems = newTotal;
                render();
            },
            scrollToItem: (index) => {
                container.scrollTop = index * itemHeight;
            }
        };
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { performance, virtualScroll };
}

// Initialize performance features when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    performance.init();
});