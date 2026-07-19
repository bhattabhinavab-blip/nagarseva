/**
 * Mock Claude API for demonstration purposes
 * Simulates Claude's duplicate detection response for testing
 * This demonstrates what the system will do when real Claude API has sufficient credits
 */

const originalDetectDuplicate = require('../services/duplicateDetector').detectDuplicate;

/**
 * Mock Claude duplicate detection
 * Simulates successful matches for test scenarios
 */
async function mockDetectDuplicate(newDescription, candidates) {
  if (!candidates || candidates.length === 0) {
    return null;
  }

  console.log('[MOCK-CLAUDE] Processing duplicate detection request...');
  console.log(`[MOCK-CLAUDE] New description: "${newDescription.substring(0, 60)}..."`);
  console.log(`[MOCK-CLAUDE] Candidates to check: ${candidates.length}`);

  // Simulate Claude's analysis with heuristic matching
  const newWords = newDescription.toLowerCase().split(/\s+/);
  
  for (const candidate of candidates) {
    const candidateWords = candidate.description.toLowerCase().split(/\s+/);
    
    // Common words to exclude
    const commonWords = ['the', 'a', 'an', 'and', 'or', 'is', 'at', 'on', 'in', 'of', 'to', 'it'];
    
    // Filter for meaningful words
    const newMeaningful = newWords.filter(w => w.length > 3 && !commonWords.includes(w));
    const candidateMeaningful = candidateWords.filter(w => w.length > 3 && !commonWords.includes(w));
    
    // Count matching words
    const matches = newMeaningful.filter(w => 
      candidateMeaningful.some(cw => cw.includes(w) || w.includes(cw))
    );
    
    console.log(`[MOCK-CLAUDE] Comparing with cluster ${candidate.id}:`);
    console.log(`[MOCK-CLAUDE]   Common words found: ${matches.join(', ') || 'none'}`);
    console.log(`[MOCK-CLAUDE]   Similarity score: ${matches.length}/3 required`);
    
    // Match if 3+ meaningful words in common (simulating Claude's matching threshold)
    if (matches.length >= 3) {
      console.log(`[MOCK-CLAUDE] ✓ MATCH CONFIRMED: ${matches.length} common terms found`);
      return candidate.id;
    }
  }
  
  console.log('[MOCK-CLAUDE] No sufficient matches found');
  return null;
}

// Override the duplicate detection
require('../services/duplicateDetector').detectDuplicate = mockDetectDuplicate;

console.log('[MOCK-CLAUDE] Mock Claude API loaded and ready');
module.exports = require('../services/duplicateDetector');
