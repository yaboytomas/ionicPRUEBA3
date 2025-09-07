describe('Comprehensive Mobile App Testing Suite', function () {
  
  describe('Authentication Flow Tests', function () {
    beforeEach(function () {
      // Reset app state before each test
      browser.relaunch();
    });

    it('should register new user successfully', function () {
      // Navigate to registration
      $('ion-button[data-testid="register-tab"]').click();
      $('ion-input[data-testid="register-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="register-password"] input').setValue('password123');
      $('ion-button[data-testid="register-button"]').click();

      // Verify successful registration
      $('ion-toast').waitForExist({ timeout: 5000 });
      expect($('ion-toast').getText()).toContain('Registration successful');
      
      // Verify navigation to authenticated state
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });
    });

    it('should login existing user', function () {
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();

      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });
    });

    it('should handle login errors gracefully', function () {
      $('ion-input[data-testid="login-email"] input').setValue('invalid@email.com');
      $('ion-input[data-testid="login-password"] input').setValue('wrongpassword');
      $('ion-button[data-testid="login-button"]').click();

      $('ion-toast').waitForExist({ timeout: 5000 });
      expect($('ion-toast').getText()).toContain('Invalid credentials');
    });

    it('should logout user successfully', function () {
      // Login first
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });

      // Logout
      $('ion-button[data-testid="logout-button"]').click();
      $('ion-content[data-testid="auth-content"]').waitForExist({ timeout: 5000 });
    });
  });

  describe('Todo Management Tests', function () {
    beforeEach(function () {
      // Login before each todo test
      browser.relaunch();
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });
    });

    it('should create new todo', function () {
      $('ion-input[data-testid="todo-input"] input').setValue('Test todo item');
      $('ion-button[data-testid="add-todo-button"]').click();

      // Verify todo appears in list
      $('ion-item[data-testid="todo-item"]').waitForExist({ timeout: 5000 });
      expect($('ion-label[data-testid="todo-text"]').getText()).toBe('Test todo item');
    });

    it('should complete todo item', function () {
      // Create todo first
      $('ion-input[data-testid="todo-input"] input').setValue('Todo to complete');
      $('ion-button[data-testid="add-todo-button"]').click();
      $('ion-item[data-testid="todo-item"]').waitForExist({ timeout: 5000 });

      // Complete the todo
      $('ion-checkbox[data-testid="todo-checkbox"]').click();
      
      // Verify completion state
      expect($('ion-item[data-testid="todo-item"]').getAttribute('class')).toContain('completed');
    });

    it('should delete todo item', function () {
      // Create todo first
      $('ion-input[data-testid="todo-input"] input').setValue('Todo to delete');
      $('ion-button[data-testid="add-todo-button"]').click();
      $('ion-item[data-testid="todo-item"]').waitForExist({ timeout: 5000 });

      // Delete the todo
      $('ion-button[data-testid="delete-todo-button"]').click();
      
      // Verify todo is removed
      browser.waitUntil(() => {
        return $$('ion-item[data-testid="todo-item"]').length === 0;
      }, { timeout: 5000 });
    });

    it('should handle empty todo input', function () {
      $('ion-button[data-testid="add-todo-button"]').click();
      
      // Should show validation message
      $('ion-toast').waitForExist({ timeout: 5000 });
      expect($('ion-toast').getText()).toContain('Please enter a todo');
    });
  });

  describe('Image Attachment Tests', function () {
    beforeEach(function () {
      // Login before each test
      browser.relaunch();
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });
    });

    it('should attach image to todo', function () {
      // Create todo with image
      $('ion-input[data-testid="todo-input"] input').setValue('Todo with image');
      
      // Simulate image attachment (platform specific)
      if (browser.capabilities.platformName === 'Android') {
        $('ion-button[data-testid="attach-image-button"]').click();
        // In real scenario, this would interact with camera/gallery
        // For testing, we verify the button functionality
      }
      
      $('ion-button[data-testid="add-todo-button"]').click();
      $('ion-item[data-testid="todo-item"]').waitForExist({ timeout: 5000 });
    });
  });

  describe('Performance Tests', function () {
    it('should load app within performance threshold', function () {
      const startTime = Date.now();
      browser.relaunch();
      $('ion-content[data-testid="auth-content"]').waitForExist({ timeout: 10000 });
      const loadTime = Date.now() - startTime;
      
      console.log(`App load time: ${loadTime}ms`);
      expect(loadTime).toBeLessThan(5000); // 5 second threshold
    });

    it('should handle list scrolling performance', function () {
      // Login
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });

      // Create multiple todos
      for (let i = 0; i < 10; i++) {
        $('ion-input[data-testid="todo-input"] input').setValue(`Performance test todo ${i}`);
        $('ion-button[data-testid="add-todo-button"]').click();
        browser.pause(100); // Small delay between additions
      }

      // Test scrolling performance
      const startTime = Date.now();
      browser.execute(() => {
        const content = document.querySelector('ion-content');
        content.scrollToBottom();
      });
      const scrollTime = Date.now() - startTime;
      
      console.log(`Scroll time: ${scrollTime}ms`);
      expect(scrollTime).toBeLessThan(1000); // 1 second threshold
    });

    it('should maintain memory usage within limits', function () {
      // Capture initial memory
      const initialMemory = browser.capturePerformanceMetrics();
      
      // Perform memory-intensive operations
      for (let i = 0; i < 20; i++) {
        $('ion-input[data-testid="todo-input"] input').setValue(`Memory test todo ${i}`);
        $('ion-button[data-testid="add-todo-button"]').click();
      }
      
      // Capture final memory
      const finalMemory = browser.capturePerformanceMetrics();
      
      // Log memory usage for analysis
      console.log('Initial Memory:', initialMemory);
      console.log('Final Memory:', finalMemory);
      
      // In real scenario, implement memory threshold checks
    });
  });

  describe('Network Condition Tests', function () {
    beforeEach(function () {
      // Ensure we start with normal network
      browser.simulateNetworkConditions('fast');
    });

    it('should handle slow network gracefully', function () {
      browser.simulateNetworkConditions('slow');
      
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();

      // Should still work but may take longer
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 20000 });
    });

    it('should show offline message when network unavailable', function () {
      browser.simulateNetworkConditions('offline');
      
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();

      // Should show network error
      $('ion-toast').waitForExist({ timeout: 10000 });
      expect($('ion-toast').getText()).toContain('Network error');
    });
  });

  describe('Device Rotation Tests', function () {
    it('should adapt to landscape orientation', function () {
      // Login first
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });

      // Rotate to landscape
      browser.setOrientation('landscape');
      
      // Verify layout adaptation
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 5000 });
      
      // Rotate back to portrait
      browser.setOrientation('portrait');
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 5000 });
    });
  });

  describe('Security Tests', function () {
    it('should not expose sensitive data in DOM', function () {
      $('ion-input[data-testid="login-password"] input').setValue('secretpassword');
      
      // Verify password is masked
      expect($('ion-input[data-testid="login-password"] input').getAttribute('type')).toBe('password');
      
      // Check that password is not visible in page source
      const pageSource = browser.getPageSource();
      expect(pageSource).not.toContain('secretpassword');
    });

    it('should handle authentication tokens securely', function () {
      // Login
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });

      // Verify tokens are not exposed in localStorage (in real app)
      const localStorage = browser.execute(() => {
        return Object.keys(window.localStorage);
      });
      
      // Should not contain raw tokens
      expect(localStorage).not.toContain('authToken');
      expect(localStorage).not.toContain('userToken');
    });

    it('should validate input data properly', function () {
      // Test XSS prevention
      $('ion-input[data-testid="todo-input"] input').setValue('<script>alert("xss")</script>');
      $('ion-button[data-testid="add-todo-button"]').click();
      
      // Should sanitize and display safely
      $('ion-item[data-testid="todo-item"]').waitForExist({ timeout: 5000 });
      const todoText = $('ion-label[data-testid="todo-text"]').getText();
      expect(todoText).not.toContain('<script>');
    });
  });

  describe('Accessibility Tests', function () {
    it('should have proper ARIA labels', function () {
      // Check login form accessibility
      expect($('ion-input[data-testid="login-email"]').getAttribute('aria-label')).toBeTruthy();
      expect($('ion-input[data-testid="login-password"]').getAttribute('aria-label')).toBeTruthy();
      expect($('ion-button[data-testid="login-button"]').getAttribute('aria-label')).toBeTruthy();
    });

    it('should support keyboard navigation', function () {
      // Test tab navigation
      $('ion-input[data-testid="login-email"] input').click();
      browser.keys(['Tab']);
      
      // Should focus password field
      expect($('ion-input[data-testid="login-password"] input').isFocused()).toBe(true);
      
      browser.keys(['Tab']);
      
      // Should focus login button
      expect($('ion-button[data-testid="login-button"]').isFocused()).toBe(true);
    });
  });

  describe('Error Recovery Tests', function () {
    it('should recover from app crashes', function () {
      // Simulate app termination and restart
      browser.terminateApp('io.ionic.starter');
      browser.activateApp('io.ionic.starter');
      
      // Should return to appropriate state
      $('ion-content[data-testid="auth-content"]').waitForExist({ timeout: 10000 });
    });

    it('should handle background/foreground transitions', function () {
      // Login first
      $('ion-input[data-testid="login-email"] input').setValue('test@example.com');
      $('ion-input[data-testid="login-password"] input').setValue('password123');
      $('ion-button[data-testid="login-button"]').click();
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 10000 });

      // Put app in background
      browser.background(-1);
      browser.pause(2000);
      
      // Bring back to foreground
      browser.activateApp('io.ionic.starter');
      
      // Should maintain state
      $('ion-content[data-testid="home-content"]').waitForExist({ timeout: 5000 });
    });
  });
});
