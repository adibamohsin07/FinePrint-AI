import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildVoiceCacheKey,
  formatAudioTime,
  MAX_VOICE_SUMMARY_CHARS,
  prepareSummaryForSpeech,
} from './voiceSummary.ts';

test('prepareSummaryForSpeech returns empty string for blank input and normalizes whitespace', () => {
  assert.equal(prepareSummaryForSpeech('   \n\t  '), '');
  assert.equal(
    prepareSummaryForSpeech('  Short   summary\nwith   newlines.  '),
    'Short summary with newlines.'
  );
});

test('prepareSummaryForSpeech keeps normal summaries intact and caps overly long summaries at sentence or word boundary', () => {
  const short = 'This 12-month lease sets rent at $2,150/month and requires 60 days notice.';
  assert.equal(prepareSummaryForSpeech(short), short);

  const sentence = 'This agreement includes automatic renewal and early termination charges. ';
  const longText = sentence.repeat(25).trim();
  const capped = prepareSummaryForSpeech(longText);
  assert.ok(capped.length <= MAX_VOICE_SUMMARY_CHARS);
  assert.ok(capped.endsWith('.'));
});

test('buildVoiceCacheKey namespaces summary by active language', () => {
  const enKey = buildVoiceCacheKey('Lease summary text.', 'en');
  const hiKey = buildVoiceCacheKey('Lease summary text.', 'hi');
  assert.notEqual(enKey, hiKey);
  assert.equal(buildVoiceCacheKey('   ', 'en'), '');
});

test('formatAudioTime formats seconds safely as m:ss', () => {
  assert.equal(formatAudioTime(0), '0:00');
  assert.equal(formatAudioTime(9), '0:09');
  assert.equal(formatAudioTime(75.8), '1:15');
  assert.equal(formatAudioTime(Number.NaN), '0:00');
  assert.equal(formatAudioTime(-4), '0:00');
});
