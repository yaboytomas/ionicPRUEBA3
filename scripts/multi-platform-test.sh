#!/bin/bash
# Multi-platform emulator testing script

set -e

echo "🚀 Starting Multi-Platform Emulator Testing"

# Configuration
ANDROID_DEVICES=("Pixel_API_30" "Pixel_API_33" "Tablet_API_30")
APK_PATH="android/app/build/outputs/apk/debug/app-debug.apk"
TEST_RESULTS_DIR="test-results"

# Create results directory
mkdir -p $TEST_RESULTS_DIR

echo "📱 Configuring Android Emulators..."

# Function to create AVD if it doesn't exist
create_avd_if_missing() {
    local avd_name=$1
    local system_image=$2
    local device_type=${3:-"pixel"}
    
    if ! $ANDROID_HOME/cmdline-tools/latest/bin/avdmanager list avd | grep -q "$avd_name"; then
        echo "Creating AVD: $avd_name"
        $ANDROID_HOME/cmdline-tools/latest/bin/avdmanager create avd \
            -n "$avd_name" \
            -k "$system_image" \
            --device "$device_type" \
            --force
        
        # Configure for testing
        cat >> ~/.android/avd/${avd_name}.avd/config.ini << EOF
hw.gpu.enabled=yes
hw.gpu.mode=host
hw.ramSize=4096
hw.keyboard=yes
hw.gps=yes
hw.camera.back=webcam0
hw.camera.front=webcam0
hw.sensors.orientation=yes
disk.dataPartition.size=8192MB
EOF
    fi
}

# Create AVDs for different scenarios
create_avd_if_missing "Pixel_API_30" "system-images;android-30;google_apis;x86_64"
create_avd_if_missing "Pixel_API_33" "system-images;android-33;google_apis;x86_64"
create_avd_if_missing "Tablet_API_30" "system-images;android-30;google_apis;x86_64" "tablet"

# Function to start emulator and wait for boot
start_emulator() {
    local avd_name=$1
    echo "Starting emulator: $avd_name"
    
    $ANDROID_HOME/emulator/emulator -avd "$avd_name" \
        -no-audio \
        -no-boot-anim \
        -gpu host \
        -memory 4096 \
        -partition-size 8192 &
    
    # Wait for device to be ready
    timeout 300s bash -c "
        until adb shell getprop sys.boot_completed 2>/dev/null | grep -q 1; do
            echo 'Waiting for $avd_name to boot...'
            sleep 5
        done
    "
    
    echo "✅ $avd_name is ready"
}

# Function to run tests on device
run_tests_on_device() {
    local device_id=$1
    local device_name=$2
    
    echo "📋 Running tests on $device_name ($device_id)"
    
    # Install app
    adb -s "$device_id" install -r "$APK_PATH"
    
    # Run Appium tests
    DEVICE_ID="$device_id" DEVICE_NAME="$device_name" \
        npm run test.appium -- --output-dir "$TEST_RESULTS_DIR/$device_name"
    
    # Capture device info
    adb -s "$device_id" shell getprop > "$TEST_RESULTS_DIR/${device_name}_device_info.txt"
    
    # Capture screenshots
    adb -s "$device_id" shell screencap -p /sdcard/screenshot.png
    adb -s "$device_id" pull /sdcard/screenshot.png "$TEST_RESULTS_DIR/${device_name}_screenshot.png"
    
    echo "✅ Tests completed for $device_name"
}

# Main execution
echo "🔨 Building application..."
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug && cd ..

echo "🚀 Starting emulators..."
for avd in "${ANDROID_DEVICES[@]}"; do
    start_emulator "$avd" &
done

# Wait for all emulators to start
wait

echo "📱 Detecting connected devices..."
adb devices -l

# Run tests on each device
while IFS= read -r line; do
    if [[ $line == emulator-* ]]; then
        device_id=$(echo "$line" | awk '{print $1}')
        device_name=$(adb -s "$device_id" shell getprop ro.product.model | tr -d '\r\n')
        run_tests_on_device "$device_id" "$device_name"
    fi
done < <(adb devices | grep -E "emulator-[0-9]+")

# Generate test report
echo "📊 Generating test report..."
cat > "$TEST_RESULTS_DIR/test_summary.html" << EOF
<!DOCTYPE html>
<html>
<head>
    <title>Multi-Platform Test Results</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .device { border: 1px solid #ccc; margin: 20px 0; padding: 15px; }
        .pass { color: green; }
        .fail { color: red; }
        img { max-width: 300px; margin: 10px 0; }
    </style>
</head>
<body>
    <h1>Multi-Platform Testing Results</h1>
    <p>Generated: $(date)</p>
EOF

for avd in "${ANDROID_DEVICES[@]}"; do
    cat >> "$TEST_RESULTS_DIR/test_summary.html" << EOF
    <div class="device">
        <h2>$avd</h2>
        <p>Status: <span class="pass">✅ Completed</span></p>
        <img src="${avd}_screenshot.png" alt="$avd Screenshot">
        <details>
            <summary>Device Info</summary>
            <pre>$(cat "$TEST_RESULTS_DIR/${avd}_device_info.txt" 2>/dev/null || echo "No device info available")</pre>
        </details>
    </div>
EOF
done

cat >> "$TEST_RESULTS_DIR/test_summary.html" << EOF
</body>
</html>
EOF

echo "🎉 Multi-platform testing completed!"
echo "📊 Results available in: $TEST_RESULTS_DIR/test_summary.html"

# Cleanup
echo "🧹 Cleaning up emulators..."
adb devices | grep emulator | cut -f1 | while read line; do
    adb -s $line emu kill
done
