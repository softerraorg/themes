// word-cloud.js

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - Initializing Word Cloud');
    initializeWordCloud(); 
});

function initializeWordCloud() {
    const container = document.getElementById('word-cloud-container');
    if (!container) {
        console.error('Error: Word cloud container not found');
        return;
    }

    // Base data
    const data = [
        {x: "New Arrivals", value: 90},
        {x: "Sale", value: 85},
        {x: "Best Sellers", value: 80},
        {x: "Limited Edition", value: 75},
        {x: "Trending", value: 72},
        {x: "Featured", value: 70},
        {x: "Collections", value: 68},
        {x: "Exclusive", value: 65},
        {x: "Popular", value: 60},
        {x: "Seasonal", value: 55},
        {x: "Favorites", value: 50},
        {x: "Must Have", value: 45},
        {x: "Special Offer", value: 40},
        {x: "Clearance", value: 35}
        
    ];

    try {
        anychart.onDocumentReady(function() {
            console.log('Creating word cloud chart');
            
            // Create word cloud instance
            const chart = anychart.tagCloud(data);
            
            // Basic Configuration
            chart.title('Popular Categories');
            chart.angles([0, -45, 90]);
            chart.textSpacing(5);

            // Create and configure a color scale
            var customColorScale = anychart.scales.ordinalColor();
            customColorScale.ranges([
                {less: 40},      // First color for values less than 40
                {from: 40, to: 70},  // Second color for values between 40 and 70
                {greater: 70}    // Third color for values greater than 70
            ]);
            customColorScale.colors(["purple", "red", "pink"]);

            // Set the color scale as the color scale of the chart
            chart.colorScale(customColorScale);

            // Set hover and select states
            chart.hovered().fill("brown");
            chart.selected().fill("#ff9933");
            chart.normal().fontWeight(600);

            // Configure tooltip
            chart.tooltip().format("Value: {%value}");
            
            // Set container and draw
            chart.container('word-cloud-container');
            console.log('Drawing chart...');
            
            chart.draw();
            console.log('Word cloud rendered successfully');

            // Store chart instance globally for updates
            window.wordCloudChart = chart;
        });
    } catch (error) {
        console.error('Error initializing word cloud:', error);
    }
}

// Function to update chart settings
function updateWordCloud(setting, value) {
    if (!window.wordCloudChart) {
        console.error('Word cloud not initialized');
        return;
    }

    console.log(`Updating ${setting} to:`, value);

    try {
        switch(setting) {
            case 'angles':
                const angles = value.split(',').map(Number);
                window.wordCloudChart.angles(angles);
                break;
            case 'textSpacing':
                window.wordCloudChart.textSpacing(parseInt(value));
                break;
            case 'mode':
                window.wordCloudChart.mode(value);
                break;
            case 'fontFamily':
                window.wordCloudChart.fontFamily(value);
                break;
            case 'fontWeight':
                window.wordCloudChart.fontWeight(value);
                break;
            case 'minFontSize':
                window.wordCloudChart.minFontSize(parseInt(value));
                break;
            case 'maxFontSize':
                window.wordCloudChart.maxFontSize(parseInt(value));
                break;
            case 'rotation':
                window.wordCloudChart.rotation(value);
                break;
            case 'rotationAngle':
                window.wordCloudChart.rotationAngle(parseInt(value));
                break;
            case 'animation':
                window.wordCloudChart.animation(value);
                break;
            case 'animationDuration':
                window.wordCloudChart.animation().duration(parseInt(value));
                break;
        }
        console.log(`${setting} updated successfully`);
    } catch (error) {
        console.error(`Error updating ${setting}:`, error);
    }
}