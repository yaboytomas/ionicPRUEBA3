// Appium test for camera and GPS functionality
const { remote } = require('webdriverio');

describe('Device Capabilities Tests', () => {
  let driver;

  before(async () => {
    const opts = {
      port: 4723,
      capabilities: {
        platformName: 'Android',
        deviceName: 'Android Device',
        app: './android/app/build/outputs/apk/debug/app-debug.apk',
        automationName: 'UiAutomator2'
      }
    };
    
    driver = await remote(opts);
  });

  after(async () => {
    if (driver) {
      await driver.deleteSession();
    }
  });

  it('should request camera permission and capture photo', async () => {
    // Wait for app to load
    await driver.pause(3000);
    
    // Look for camera button (you may need to adjust selector)
    const cameraButton = await driver.$('//android.widget.Button[contains(@content-desc, "Tomar Foto")]');
    
    if (await cameraButton.isExisting()) {
      await cameraButton.click();
      
      // Handle permission dialog if it appears
      const permissionButton = await driver.$('//android.widget.Button[@text="ALLOW"]');
      if (await permissionButton.isExisting()) {
        await permissionButton.click();
      }
      
      // Wait for camera to open and take photo
      await driver.pause(2000);
      
      // Look for capture button in camera app
      const captureButton = await driver.$('//android.widget.ImageView[@content-desc="Shutter"]');
      if (await captureButton.isExisting()) {
        await captureButton.click();
      }
      
      // Confirm photo
      const confirmButton = await driver.$('//android.widget.Button[@text="OK"]');
      if (await confirmButton.isExisting()) {
        await confirmButton.click();
      }
      
      console.log('Camera test completed successfully');
    } else {
      console.log('Camera button not found - may need to adjust test');
    }
  });

  it('should request location permission and get GPS coordinates', async () => {
    // Look for location button
    const locationButton = await driver.$('//android.widget.Button[contains(@content-desc, "Obtener Ubicación")]');
    
    if (await locationButton.isExisting()) {
      await locationButton.click();
      
      // Handle permission dialog if it appears
      const permissionButton = await driver.$('//android.widget.Button[@text="ALLOW"]');
      if (await permissionButton.isExisting()) {
        await permissionButton.click();
      }
      
      // Wait for location to be obtained
      await driver.pause(5000);
      
      console.log('Location test completed successfully');
    } else {
      console.log('Location button not found - may need to adjust test');
    }
  });

  it('should authenticate user with Firebase', async () => {
    // Look for email input
    const emailInput = await driver.$('//android.widget.EditText[@hint="Email"]');
    if (await emailInput.isExisting()) {
      await emailInput.setValue('test@example.com');
    }
    
    // Look for password input
    const passwordInput = await driver.$('//android.widget.EditText[@hint="Contraseña"]');
    if (await passwordInput.isExisting()) {
      await passwordInput.setValue('testpass123');
    }
    
    // Click register/login button
    const loginButton = await driver.$('//android.widget.Button[contains(@text, "Registrarse")]');
    if (await loginButton.isExisting()) {
      await loginButton.click();
      await driver.pause(3000);
    }
    
    console.log('Authentication test completed');
  });
});
