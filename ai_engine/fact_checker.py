# Fact-Checking System - Python Implementation

"""
Fact-checking system for AI-generated content
Extracts claims and verifies them against sources
"""

import json
import re
from typing import List, Dict, Any
import google.generativeai as genai
from datetime import datetime

class FactChecker:
    def __init__(self, gemini_api_key: str):
        genai.configure(api_key=gemini_api_key)
        self.model = genai.GenerativeModel('gemini-2.0-flash-exp')
    
    def extract_claims(self, content: str) -> List[Dict[str, Any]]:
        """Extract factual claims from content"""
        
        prompt = f"""
        Extract all factual claims from this text that can be verified.
        For each claim, provide:
        1. The exact claim text
        2. Type (historical_fact, statistic, quote, date, location, etc.)
        3. Verifiability (easy/medium/hard)
        
        Text: {content}
        
        Return as JSON array with format:
        [{{"claim": "...", "type": "...", "verifiability": "..."}}]
        """
        
        try:
            response = self.model.generate_content(prompt)
            claims = json.loads(response.text)
            return claims if isinstance(claims, list) else []
        except Exception as e:
            print(f"Error extracting claims: {e}")
            return []
    
    def verify_claim(self, claim: str, sources: List[str]) -> Dict[str, Any]:
        """Verify a single claim against provided sources"""
        
        # Build verification prompt
        sources_text = "\n\n".join([f"Source {i+1}: {src}" for i, src in enumerate(sources)])
        
        prompt = f"""
        Verify this claim against the provided sources:
        
        Claim: {claim}
        
        Sources:
        {sources_text}
        
        Provide:
        1. Is the claim supported? (true/false)
        2. Confidence level (0.0 to 1.0)
        3. Supporting evidence from sources
        4. Any contradictions found
        
        Return as JSON:
        {{
            "verified": true/false,
            "confidence": 0.0-1.0,
            "evidence": ["..."],
            "contradictions": ["..."]
        }}
        """
        
        try:
            response = self.model.generate_content(prompt)
            result = json.loads(response.text)
            
            return {
                'claim': claim,
                'verified': result.get('verified', False),
                'confidence': result.get('confidence', 0.0),
                'evidence': result.get('evidence', []),
                'contradictions': result.get('contradictions', []),
                'checked_at': datetime.now().isoformat()
            }
        except Exception as e:
            print(f"Error verifying claim: {e}")
            return {
                'claim': claim,
                'verified': False,
                'confidence': 0.0,
                'evidence': [],
                'contradictions': [],
                'error': str(e)
            }
    
    def fact_check_content(self, content: str, sources: List[str]) -> Dict[str, Any]:
        """Complete fact-checking workflow for content"""
        
        # Extract claims
        claims = self.extract_claims(content)
        
        if not claims:
            return {
                'overall_score': 0.0,
                'claims_checked': 0,
                'verified_claims': 0,
                'results': []
            }
        
        # Verify each claim
        results = []
        for claim_data in claims:
            claim_text = claim_data.get('claim', '')
            if claim_text:
                verification = self.verify_claim(claim_text, sources)
                verification['type'] = claim_data.get('type')
                verification['verifiability'] = claim_data.get('verifiability')
                results.append(verification)
        
        # Calculate overall score
        verified_count = sum(1 for r in results if r.get('verified'))
        avg_confidence = sum(r.get('confidence', 0) for r in results) / len(results) if results else 0
        
        return {
            'overall_score': avg_confidence,
            'claims_checked': len(results),
            'verified_claims': verified_count,
            'results': results,
            'checked_at': datetime.now().isoformat()
        }


# Usage example
if __name__ == "__main__":
    import os
    
    checker = FactChecker(os.getenv('GEMINI_API_KEY'))
    
    content = """
    Kano was founded in 999 AD and became one of the seven Hausa city-states.
    The city has a population of over 4 million people.
    """
    
    sources = [
        "https://en.wikipedia.org/wiki/Kano",
        "Historical records show Kano's founding around 999 AD"
    ]
    
    result = checker.fact_check_content(content, sources)
    print(json.dumps(result, indent=2))
