const fs = require('fs');
const path = require('path');

describe('solid food notes', () => {
  const appSource = fs.readFileSync(
    path.join(__dirname, '..', 'js', 'app.jsx'),
    'utf8'
  );

  test('notes are editable, saved, restored, and shown in care logs', () => {
    expect(appSource).toMatch(/foodName: '', date: getLocalDateInputValue\(\), amount: '', allergySeverity: 'none', reactions: '', notes: ''/);
    expect(appSource.match(/placeholder="記錄試吃情形或其他觀察\.\.\."/g)).toHaveLength(2);
    expect(appSource).toMatch(/notes: solidFoodForm\.notes\.trim\(\)/);
    expect(appSource).toMatch(/notes: record\.notes \|\| ''/);
    expect(appSource).toMatch(/const solidFoodNotes = log\.notes \|\| solidFoodRecord\?\.notes/);
  });

  test('care log entries show solid food amount, allergy level, reactions, and notes', () => {
    expect(appSource).toMatch(/record\.id === log\.sourceId/);
    expect(appSource).toContain("{solidFoodRecord.allergySeverity === 'mild' && <p>過敏等級：輕微</p>}");
    expect(appSource).toContain("{solidFoodRecord.allergySeverity === 'severe' && <p>過敏等級：嚴重</p>}");
    expect(appSource).toContain('{solidFoodReactions && <p>反應：{solidFoodReactions}</p>}');
    expect(appSource).toContain('備註：{solidFoodNotes}');
    expect(appSource).toMatch(/if \(solidFoodRecord\?\.amount\) return/);
  });

  test('both PDF views include care log supplements and amount', () => {
    expect(appSource).toContain("{ text: [formatCareLogDetail(log), formatCareLogSupplement(log)].filter(Boolean).join('\\n'), style: 'tableCell' }");
    expect(appSource).toContain("{ text: formatCareLogAmount(log) || '—', style: 'tableCell' }");
    expect(appSource).toContain('whitespace-pre-wrap">{[formatCareLogDetail(log), formatCareLogSupplement(log)]');
    expect(appSource).toContain("<td className=\"p-2\">{formatCareLogAmount(log) || '—'}</td>");
    expect(appSource).toMatch(/notes: newLogNotes\.trim\(\)/);
    expect(appSource).toContain('備註（選填）');
    expect(appSource).toContain('細節（選填）');
  });

  test('empty feeding, diaper, and bathing details are omitted', () => {
    expect(appSource).toMatch(/if \(log\.type === 'feeding' \|\| log\.type === 'diaper' \|\| log\.type === 'bathing'\) return detail;/);
  });

  test('vaccination entries show location, side effects, and notes', () => {
    expect(appSource).toMatch(/getVaccinationRecordForLog = log => log\.type === 'vaccination'/);
    expect(appSource).toContain('接種地點：{vaccinationRecord.location}');
    expect(appSource).toContain('副作用：{vaccinationSideEffects}');
    expect(appSource).toContain('備註：{vaccinationNotes}');
    expect(appSource).toContain('details.push(`接種地點：${vaccinationRecord.location}`)');
    expect(appSource).toContain('details.push(`副作用：${sideEffects}`)');
    expect(appSource).toMatch(/if \(allergySeverity\) details\.push/);
    expect(appSource).toMatch(/if \(reactions\) details\.push/);
  });

  test('vaccine dose is shown in the amount column and care log badge', () => {
    expect(appSource).toContain("Object.prototype.hasOwnProperty.call(vaccinationRecord, 'dose')");
    expect(appSource).toContain("return String(vaccinationRecord.dose || '')");
    expect(appSource).toContain('if (vaccinationRecord?.doseNumber) return `${vaccinationRecord.doseNumber} 劑`');
    expect(appSource).toContain('dose: formatVaccinationDose(vaccinationForm)');
    expect(appSource).toContain('const parseVaccinationDose = dose =>');
    expect(appSource).toContain("{ value: 'ml', label: 'ml（毫升）' }");
    expect(appSource).toContain("{ value: 'mcg', label: 'mcg（微克）' }");
    expect(appSource).toContain("{ value: 'IU', label: 'IU（國際單位）' }");
    expect(appSource).toContain(".replace(/[μµ]g/gi, 'mcg')");
    expect(appSource.match(/vaccinationDoseUnitOptions\.map\(unit =>/g)).toHaveLength(2);
    expect(appSource.match(/placeholder="例如：支、粒"/g)).toHaveLength(4);
    expect(appSource.match(/className="grid grid-cols-1 gap-2"/g)).toHaveLength(2);
    expect(appSource.match(/劑量（選填）/g)).toHaveLength(2);
    expect(appSource).toMatch(/const careLogAmount = formatCareLogAmount\(log\)/);
    expect(appSource.match(/formatCareLogAmount\(log\) \|\| '—'/g)).toHaveLength(2);
  });
});
