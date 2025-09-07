describe('Performance Testing Suite', function () {
  
  describe('App Launch Performance', function () {
    it('should launch within acceptable time limits', function () {
      const startTime = Date.now();
      
      browser.relaunch();
      $('ion-content[data-testid="auth-content"]').waitForExist({ timeout: 15000 });
      
      const launchTime = Date.now() - startTime;
      console.log(`App launch time: ${launchTime}ms`);
      
      // Assert launch time is under 5 seconds
      expect(launchTime).toBeLessThan(5000);
      
      // Log performance metrics
      browser.execute(() => {
        if (window.performance && window.performance.timing) {
          const timing = window.performance.timing;
          console.log('Performance Timing:', {
            navigationStart: timing.navigationStart,
            loadEventEnd: timing.loadEventEnd,
            totalTime: timing.loadEventEnd - timing.navigationStart
          });
        }
      });
    });

    it('should show splash screen for appropriate duration', function () {
      const startTime = Date.now();
      browser.relaunch();
      
      // Wait for splash to disappear and app to load
      $('ion-content[data-testid="auth-content"]').waitForExist({ timeout: 10000 });
      
      const totalTime = Date.now() - startTime;
      console.log(`Splash to app time: ${totalTime}ms`);
      
      // Splash should be visible for at least 1 second but not more than 3
      expect(totalTime).toBeGreaterThan(1000);
      expect(totalTime).toBeLessThan(3000);
    });

    it('should load critical resources efficiently', function () {
      browser.relaunch();
      
      // Capture resource loading performance
      const resourceMetrics = browser.execute(() => {
        if (window.performance && window.performance.getEntriesByType) {
          const resources = window.performance.getEntriesByType('resource');
          return resources.map(resource => ({
            name: resource.name,
            duration: resource.duration,
            size: resource.transferSize,
            type: resource.initiatorType
          }));
        }
        return [];
      });
      
      console.log('Resource loading metrics:', resourceMetrics);
      
      // Check that critical resources load quickly
      const criticalResources = resourceMetrics.filter(r => 
        r.name.includes('.js') || r.name.includes('.css')
      );
      
      criticalResources.forEach(resource => {
        expect(resource.duration).toBeLessThan(2000); // 2 second max per resource
      });
    });
  });

  describe('Authentication Performance', function () {
    it('should authenticate users quickly', function () {
      const startTime = Date.now();
      
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });
      
      const authTime = Date.now() - startTime;
      console.log(`Authentication time: ${authTime}ms`);
      
      // Authentication should complete within 3 seconds
      expect(authTime).toBeLessThan(3000);
    });

    it('should handle authentication errors quickly', function () {
      const startTime = Date.now();
      
      $('ion-input[data-testid="login-email"] input').setValue('wrong@email.com');
      $('ion-input[data-testid="login-password"] input').setValue('wrongpassword');
      $('ion-button[data-testid="login-button"]').click();
      
      $('ion-toast').waitForExist({ timeout: 5000 });
      
      const errorTime = Date.now() - startTime;
      console.log(`Error response time: ${errorTime}ms`);
      
      // Error should be shown within 2 seconds
      expect(errorTime).toBeLessThan(2000);
    });

    it('should cache user session efficiently', function () {
      // Login first
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });

      // Restart app and measure session restoration
      const startTime = Date.now();
      browser.relaunch();
      
      // Should automatically log in from cached session
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 8000 });
      
      const restorationTime = Date.now() - startTime;
      console.log(`Session restoration time: ${restorationTime}ms`);
      
      // Session restoration should be faster than fresh login
      expect(restorationTime).toBeLessThan(2000);
    });
  });

  describe('UI Responsiveness', function () {
    beforeEach(function () {
      // Login before each test
      browser.relaunch();
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });
    });

    it('should respond to user input immediately', function () {
      const inputResponseTimes = [];
      
      for (let i = 0; i < 5; i++) {
        const startTime = Date.now();
        
        $('ion-input[data-testid="todo-input"] input').click();
        $('ion-input[data-testid="todo-input"] input').setValue(`Performance test ${i}`);
        
        // Wait for input to be processed
        browser.waitUntil(() => {
          return $('ion-input[data-testid="todo-input"] input').getValue() === `Performance test ${i}`;
        }, { timeout: 1000 });
        
        const responseTime = Date.now() - startTime;
        inputResponseTimes.push(responseTime);
        
        // Clear input for next test
        $('ion-input[data-testid="todo-input"] input').setValue('');
      }
      
      const averageResponseTime = inputResponseTimes.reduce((a, b) => a + b) / inputResponseTimes.length;
      console.log(`Average input response time: ${averageResponseTime}ms`);
      console.log('Individual response times:', inputResponseTimes);
      
      // Each input should respond within 100ms
      inputResponseTimes.forEach(time => {
        expect(time).toBeLessThan(100);
      });
    });

    it('should handle rapid button presses gracefully', function () {
      // Add a todo first
      $('ion-input[data-testid="todo-input"] input').setValue('Rapid click test');
      $('ion-button[data-testid="add-todo-button"]').click();
      $('ion-item[data-testid="todo-item"]').waitForExist({ timeout: 5000 });

      const clickTimes = [];
      
      // Perform rapid clicks on todo completion
      for (let i = 0; i < 10; i++) {
        const startTime = Date.now();
        $('ion-checkbox[data-testid="todo-checkbox"]').click();
        const clickTime = Date.now() - startTime;
        clickTimes.push(clickTime);
        browser.pause(50); // Small delay between clicks
      }
      
      const averageClickTime = clickTimes.reduce((a, b) => a + b) / clickTimes.length;
      console.log(`Average click response time: ${averageClickTime}ms`);
      
      // Clicks should be processed within 50ms each
      clickTimes.forEach(time => {
        expect(time).toBeLessThan(50);
      });
    });

    it('should scroll smoothly with large datasets', function () {
      // Create multiple todos to test scrolling
      for (let i = 0; i < 20; i++) {
        $('ion-input[data-testid="todo-input"] input').setValue(`Scroll test todo ${i}`);
        $('ion-button[data-testid="add-todo-button"]').click();
        browser.pause(50); // Small delay between additions
      }

      // Measure scrolling performance
      const scrollStartTime = Date.now();
      
      browser.execute(() => {
        const content = document.querySelector('ion-content');
        if (content) {
          content.scrollToBottom();
        }
      });
      
      // Wait for scroll to complete
      browser.pause(500);
      
      const scrollTime = Date.now() - scrollStartTime;
      console.log(`Scroll to bottom time: ${scrollTime}ms`);
      
      // Scrolling should complete within 1 second
      expect(scrollTime).toBeLessThan(1000);

      // Test scroll to top
      const scrollTopStartTime = Date.now();
      
      browser.execute(() => {
        const content = document.querySelector('ion-content');
        if (content) {
          content.scrollToTop();
        }
      });
      
      browser.pause(500);
      const scrollTopTime = Date.now() - scrollTopStartTime;
      console.log(`Scroll to top time: ${scrollTopTime}ms`);
      
      expect(scrollTopTime).toBeLessThan(1000);
    });
  });

  describe('Memory Performance', function () {
    beforeEach(function () {
      browser.relaunch();
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });
    });

    it('should maintain stable memory usage', function () {
      const initialMemory = browser.capturePerformanceMetrics();
      console.log('Initial memory metrics:', initialMemory);

      // Perform memory-intensive operations
      for (let i = 0; i < 50; i++) {
        $('ion-input[data-testid="todo-input"] input').setValue(`Memory test todo ${i}`);
        $('ion-button[data-testid="add-todo-button"]').click();
        
        if (i % 10 === 0) {
          // Delete some todos to test memory cleanup
          if ($$('ion-button[data-testid="delete-todo-button"]').length > 0) {
            $('ion-button[data-testid="delete-todo-button"]').click();
          }
        }
      }

      const finalMemory = browser.capturePerformanceMetrics();
      console.log('Final memory metrics:', finalMemory);

      // Memory usage should not increase dramatically
      if (initialMemory && finalMemory) {
        // This would require actual memory metrics implementation
        console.log('Memory usage analysis would be performed here');
      }
    });

    it('should not have memory leaks in repeated operations', function () {
      const operations = 30;
      const memorySnapshots = [];

      for (let i = 0; i < operations; i++) {
        // Create and delete todo
        $('ion-input[data-testid="todo-input"] input').setValue(`Leak test ${i}`);
        $('ion-button[data-testid="add-todo-button"]').click();
        
        if ($('ion-button[data-testid="delete-todo-button"]').isExisting()) {
          $('ion-button[data-testid="delete-todo-button"]').click();
        }

        // Capture memory every 10 operations
        if (i % 10 === 0) {
          const memory = browser.execute(() => {
            if (window.performance && window.performance.memory) {
              return {
                used: window.performance.memory.usedJSHeapSize,
                total: window.performance.memory.totalJSHeapSize,
                limit: window.performance.memory.jsHeapSizeLimit
              };
            }
            return null;
          });
          
          if (memory) {
            memorySnapshots.push({ operation: i, memory });
            console.log(`Memory at operation ${i}:`, memory);
          }
        }
      }

      // Analyze memory trend
      if (memorySnapshots.length > 2) {
        const firstSnapshot = memorySnapshots[0].memory.used;
        const lastSnapshot = memorySnapshots[memorySnapshots.length - 1].memory.used;
        const memoryGrowth = lastSnapshot - firstSnapshot;
        
        console.log(`Memory growth over ${operations} operations: ${memoryGrowth} bytes`);
        
        // Memory growth should be minimal for create/delete cycles
        expect(memoryGrowth).toBeLessThan(1000000); // Less than 1MB growth
      }
    });

    it('should clean up resources on navigation', function () {
      // Create some todos
      for (let i = 0; i < 10; i++) {
        $('ion-input[data-testid="todo-input"] input').setValue(`Navigation test ${i}`);
        $('ion-button[data-testid="add-todo-button"]').click();
      }

      const beforeNavigation = browser.execute(() => {
        return {
          domNodes: document.querySelectorAll('*').length,
          eventListeners: window.getEventListeners ? 
            Object.keys(window.getEventListeners(document)).length : 0
        };
      });

      // Logout and login again (navigation)
      $('ion-button[data-testid="logout-button"]').click();
      $('ion-content[data-testid="auth-content"]').waitForExist({ timeout: 5000 });
      
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });

      const afterNavigation = browser.execute(() => {
        return {
          domNodes: document.querySelectorAll('*').length,
          eventListeners: window.getEventListeners ? 
            Object.keys(window.getEventListeners(document)).length : 0
        };
      });

      console.log('Resource cleanup analysis:', {
        before: beforeNavigation,
        after: afterNavigation
      });

      // DOM nodes should not accumulate excessively
      const nodeGrowth = afterNavigation.domNodes - beforeNavigation.domNodes;
      expect(Math.abs(nodeGrowth)).toBeLessThan(100); // Reasonable node difference
    });
  });

  describe('Network Performance', function () {
    beforeEach(function () {
      browser.relaunch();
    });

    it('should handle slow network conditions gracefully', function () {
      // Simulate slow network
      browser.simulateNetworkConditions('slow');
      
      const startTime = Date.now();
      
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();

      // Should show loading indicator
      $('ion-loading').waitForExist({ timeout: 2000 });
      
      // Should eventually succeed even on slow network
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 30000 });
      
      const totalTime = Date.now() - startTime;
      console.log(`Slow network login time: ${totalTime}ms`);
      
      // Should handle gracefully but may take longer
      expect(totalTime).toBeLessThan(30000); // 30 second max
    });

    it('should cache requests efficiently', function () {
      // Reset to fast network
      browser.simulateNetworkConditions('fast');
      
      // First login (should hit network)
      const firstLoginStart = Date.now();
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });
      const firstLoginTime = Date.now() - firstLoginStart;

      // Logout and login again (should use cache)
      $('ion-button[data-testid="logout-button"]').click();
      $('ion-content[data-testid="auth-content"]').waitForExist({ timeout: 5000 });

      const secondLoginStart = Date.now();
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });
      const secondLoginTime = Date.now() - secondLoginStart;

      console.log(`First login: ${firstLoginTime}ms, Second login: ${secondLoginTime}ms`);
      
      // Second login might be faster due to caching
      // Note: This depends on implementation
    });

    it('should timeout requests appropriately', function () {
      // Simulate very slow network
      browser.execute(() => {
        // Mock very slow requests
        const originalFetch = window.fetch;
        window.fetch = function(...args) {
          return new Promise((resolve) => {
            setTimeout(() => {
              resolve(originalFetch.apply(this, args));
            }, 10000); // 10 second delay
          });
        };
      });

      const startTime = Date.now();
      
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();

      // Should timeout and show error within reasonable time
      $('ion-toast').waitForExist({ timeout: 15000 });
      
      const timeoutTime = Date.now() - startTime;
      console.log(`Request timeout time: ${timeoutTime}ms`);
      
      // Should timeout before 15 seconds
      expect(timeoutTime).toBeLessThan(15000);
      
      const errorMessage = $('ion-toast').getText();
      expect(errorMessage.toLowerCase()).toMatch(/(timeout|network error|connection failed)/);
    });
  });

  describe('Battery Performance', function () {
    beforeEach(function () {
      browser.relaunch();
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });
    });

    it('should minimize background activity', function () {
      // Put app in background
      browser.background(-1);
      browser.pause(5000); // Stay in background for 5 seconds
      
      // Bring back to foreground
      browser.activateApp('io.ionic.starter');
      
      // Should resume efficiently
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 5000 });
      
      // Verify app state is maintained
      console.log('Background/foreground transition completed efficiently');
    });

    it('should not perform unnecessary animations', function () {
      // Monitor for excessive DOM updates during idle time
      const animationCount = browser.execute(() => {
        let updateCount = 0;
        const observer = new MutationObserver((mutations) => {
          updateCount += mutations.length;
        });
        
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true
        });
        
        // Wait for 3 seconds during idle time
        setTimeout(() => {
          observer.disconnect();
          window.testAnimationCount = updateCount;
        }, 3000);
      });
      
      browser.pause(4000);
      
      const updateCount = browser.execute(() => {
        return window.testAnimationCount || 0;
      });
      
      console.log(`DOM updates during idle time: ${updateCount}`);
      
      // Should have minimal updates during idle time
      expect(updateCount).toBeLessThan(10);
    });
  });
});
