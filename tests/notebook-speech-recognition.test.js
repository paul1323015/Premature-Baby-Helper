const fs = require('fs');
const path = require('path');

describe('notebook speech recognition', () => {
  test('keeps listening after a browser recognition end event', () => {
    const appSource = fs.readFileSync(
      path.join(__dirname, '..', 'js', 'app.jsx'),
      'utf8'
    );

    expect(appSource).toMatch(/const noteVoiceShouldStopRef = React\.useRef\(false\)/);
    expect(appSource).toMatch(/recognition\.continuous = true/);
    expect(appSource).toMatch(/if \(noteVoiceRestartTimeoutRef\.current\) window\.clearTimeout/);
    expect(appSource).toMatch(/if \(!noteVoiceShouldStopRef\.current\)[\s\S]*?recognition\.start\(\)/);
  });

  test('manual stop and fatal recognition errors do not restart', () => {
    const appSource = fs.readFileSync(
      path.join(__dirname, '..', 'js', 'app.jsx'),
      'utf8'
    );

    expect(appSource).toMatch(/noteVoiceShouldStopRef\.current = true;[\s\S]*?recognition\.stop\(\)/);
    expect(appSource).toMatch(/event\.error === 'not-allowed'[\s\S]*?noteVoiceShouldStopRef\.current = true/);
    expect(appSource).toMatch(/event\.error === 'network'[\s\S]*?noteVoiceShouldStopRef\.current = true/);
  });
});
