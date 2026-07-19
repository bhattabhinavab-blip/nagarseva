const duplicateDetectorModule = require('../services/duplicateDetector');

/**
 * Mock Anthropic Claude API for demonstration and testing
 * When ANTHROPIC_API_KEY is not set, we simulate Claude's behavior
 */

const originalDetectDuplicate = duplicateDetectorModule.detectDuplicate;

/**
 * Simulated Claude duplicate detection
 * Uses heuristics to determine if descriptions match
 */
function mockDetectDuplicate(newDescription, candidates) {
  if (!candidates || candidates.length === 0) {
    return null;
  }

  console.log('[MOCK-AI] Simulating Claude duplicate detection...');
  
  // Simple heuristic: if descriptions share 3+ common meaningful words, likely a match
  const newWords = newDescription.toLowerCase().split(/\s+/);
  
  for (const candidate of candidates) {
    const candidateWords = candidate.description.toLowerCase().split(/\s+/);
    
    // Find common words (excluding common words)
    const commonWords = ['the', 'a', 'an', 'and', 'or', 'is', 'at', 'on', 'in', 'of', 'to', 'it'];
    const newMeaningful = newWords.filter(w => w.length > 3 && !commonWords.includes(w));
    const candidateMeaningful = candidateWords.filter(w => w.length > 3 && !commonWords.includes(w));
    
    const matches = newMeaningful.filter(w => 
      candidateMeaningful.some(cw => cw.includes(w) || w.includes(cw))
    );
    
    console.log(`[MOCK-AI] Comparing with cluster ${candidate.id}:`);
    console.log(`[MOCK-AI]   Common meaningful words: ${matches.join(', ') || 'none'}`);
    
    // If 3+ meaningful words match, consider it a duplicate
    if (matches.length >= 3) {
      console.log(`[MOCK-AI] MATCH FOUND: ${matches.length} common words`);
      return candidate.id;
    }
  }
  
  console.log('[MOCK-AI] No matches found');
  return null;
}

/**
 * Override detectDuplicate with mock implementation
 */
duplicateDetectorModule.detectDuplicate = mockDetectDuplicate;

module.exports = duplicateDetectorModule;
