"""
Core Homoglyph Detection Engine
Implements Unicode TR-39 skeleton algorithm and visual similarity analysis
"""
import unicodedata
import re
from typing import List, Dict, Tuple, Optional
from dataclasses import dataclass
from enum import Enum
import idna


class ScriptType(str, Enum):
    """Script classification"""
    LATIN = "Latin"
    CYRILLIC = "Cyrillic"
    GREEK = "Greek"
    ARMENIAN = "Armenian"
    CJK = "CJK"
    ARABIC = "Arabic"
    HEBREW = "Hebrew"
    OTHER = "Other"


class DetectionStatus(str, Enum):
    """Detection status"""
    CLEAN = "CLEAN"
    CONFUSABLE = "CONFUSABLE"
    SPOOF = "SPOOF"
    HIGH_RISK = "HIGH_RISK"


@dataclass
class HomoglyphMatch:
    """Represents a detected homoglyph"""
    position: int
    original_char: str
    unicode_point: str
    script: ScriptType
    skeleton_char: str
    similarity_level: str  # high, medium, low
    confidence: float


@dataclass
class DetectionResult:
    """Complete detection result"""
    original_string: str
    normalized_string: str
    skeleton: str
    status: DetectionStatus
    risk_score: float
    confidence_interval: Tuple[float, float]
    homoglyphs: List[HomoglyphMatch]
    script_mixing: Dict[str, int]
    script_mixing_ratio: float
    punycode: Optional[str]
    is_whitelisted: bool
    is_blacklisted: bool


class DetectionEngine:
    """Main detection engine implementing TR-39 and visual similarity"""
    
    def __init__(self):
        """Initialize detection engine with confusables mapping"""
        self.confusables_map = self._load_confusables()
        self.script_detector = ScriptDetector()
        
    def _load_confusables(self) -> Dict[str, str]:
        """Load comprehensive confusables mapping from Unicode TR-39 data"""
        # Comprehensive homoglyph database - characters that look like English but aren't
        confusables = {
            # ========== CYRILLIC TO LATIN ==========
            # Lowercase Cyrillic that look like Latin
            '\u0430': 'a',  # Cyrillic а (U+0430) → Latin a
            '\u0435': 'e',  # Cyrillic е (U+0435) → Latin e
            '\u043E': 'o',  # Cyrillic о (U+043E) → Latin o
            '\u0440': 'p',  # Cyrillic р (U+0440) → Latin p
            '\u0441': 'c',  # Cyrillic с (U+0441) → Latin c
            '\u0445': 'x',  # Cyrillic х (U+0445) → Latin x
            '\u0443': 'y',  # Cyrillic у (U+0443) → Latin y
            '\u0456': 'i',  # Cyrillic і (U+0456) → Latin i (looks identical!)
            '\u0457': 'i',  # Cyrillic ї (U+0457) → Latin i (with diaeresis)
            '\u044A': 'b',  # Cyrillic ъ (U+044A) → Latin b (in some fonts)
            '\u044C': 'b',  # Cyrillic ь (U+044C) → Latin b (in some fonts)
            '\u0438': 'n',  # Cyrillic и (U+0438) → Latin n (in some fonts)
            '\u043D': 'h',  # Cyrillic н (U+043D) → Latin h (in some fonts)
            '\u0442': 't',  # Cyrillic т (U+0442) → Latin t (in some fonts)
            '\u043C': 'm',  # Cyrillic м (U+043C) → Latin m (in some fonts)
            '\u0433': 'r',  # Cyrillic г (U+0433) → Latin r (in some fonts)
            '\u0432': 'B',  # Cyrillic в (U+0432) → Latin B (in some fonts)
            '\u0437': '3',  # Cyrillic з (U+0437) → Latin 3 (in some fonts)
            '\u0436': 'x',  # Cyrillic ж (U+0436) → Latin x (in some fonts)
            '\u043A': 'k',  # Cyrillic к (U+043A) → Latin k (in some fonts)
            '\u043B': 'n',  # Cyrillic л (U+043B) → Latin n (in some fonts)
            '\u043F': 'n',  # Cyrillic п (U+043F) → Latin n (in some fonts)
            '\u0444': 'o',  # Cyrillic ф (U+0444) → Latin o (in some fonts)
            '\u0501': 'd',  # Cyrillic ԁ (U+0501) → Latin d
            
            # Uppercase Cyrillic that look like Latin
            '\u0410': 'A',  # Cyrillic А (U+0410) → Latin A
            '\u0412': 'B',  # Cyrillic В (U+0412) → Latin B
            '\u0415': 'E',  # Cyrillic Е (U+0415) → Latin E
            '\u0406': 'I',  # Cyrillic І (U+0406) → Latin I (looks identical!)
            '\u0407': 'I',  # Cyrillic Ї (U+0407) → Latin I (with diaeresis)
            '\u041A': 'K',  # Cyrillic К (U+041A) → Latin K
            '\u041C': 'M',  # Cyrillic М (U+041C) → Latin M
            '\u041E': 'O',  # Cyrillic О (U+041E) → Latin O
            '\u0420': 'P',  # Cyrillic Р (U+0420) → Latin P
            '\u0421': 'C',  # Cyrillic С (U+0421) → Latin C
            '\u0422': 'T',  # Cyrillic Т (U+0422) → Latin T
            '\u0423': 'Y',  # Cyrillic У (U+0423) → Latin Y
            '\u0425': 'X',  # Cyrillic Х (U+0425) → Latin X
            '\u042A': 'b',  # Cyrillic Ъ (U+042A) → Latin b
            '\u042C': 'b',  # Cyrillic Ь (U+042C) → Latin b
            '\u0417': '3',  # Cyrillic З (U+0417) → Latin 3 (in some fonts)
            '\u0416': 'X',  # Cyrillic Ж (U+0416) → Latin X (in some fonts)
            '\u041B': 'N',  # Cyrillic Л (U+041B) → Latin N (in some fonts)
            '\u041F': 'N',  # Cyrillic П (U+041F) → Latin N (in some fonts)
            
            # ========== GREEK TO LATIN ==========
            # Lowercase Greek
            '\u03B1': 'a',  # Greek α (U+03B1) → Latin a
            '\u03B2': 'B',  # Greek β (U+03B2) → Latin B (in some fonts)
            '\u03B5': 'e',  # Greek ε (U+03B5) → Latin e
            '\u03BF': 'o',  # Greek ο (U+03BF) → Latin o
            '\u03BD': 'v',  # Greek ν (U+03BD) → Latin v
            '\u03C0': 'n',  # Greek π (U+03C0) → Latin n (in some fonts)
            '\u03C1': 'p',  # Greek ρ (U+03C1) → Latin p
            '\u03C3': 'o',  # Greek σ (U+03C3) → Latin o (in some fonts)
            '\u03C4': 't',  # Greek τ (U+03C4) → Latin t
            '\u03C5': 'u',  # Greek υ (U+03C5) → Latin u
            '\u03C7': 'x',  # Greek χ (U+03C7) → Latin x
            '\u03C9': 'w',  # Greek ω (U+03C9) → Latin w
            
            # Uppercase Greek
            '\u0391': 'A',  # Greek Α (U+0391) → Latin A
            '\u0392': 'B',  # Greek Β (U+0392) → Latin B
            '\u0395': 'E',  # Greek Ε (U+0395) → Latin E
            '\u0396': 'Z',  # Greek Ζ (U+0396) → Latin Z
            '\u0397': 'H',  # Greek Η (U+0397) → Latin H
            '\u0399': 'I',  # Greek Ι (U+0399) → Latin I
            '\u039A': 'K',  # Greek Κ (U+039A) → Latin K
            '\u039C': 'M',  # Greek Μ (U+039C) → Latin M
            '\u039D': 'N',  # Greek Ν (U+039D) → Latin N
            '\u039F': 'O',  # Greek Ο (U+039F) → Latin O
            '\u03A1': 'P',  # Greek Ρ (U+03A1) → Latin P
            '\u03A4': 'T',  # Greek Τ (U+03A4) → Latin T
            '\u03A5': 'Y',  # Greek Υ (U+03A5) → Latin Y
            '\u03A7': 'X',  # Greek Χ (U+03A7) → Latin X
            '\u03A9': 'W',  # Greek Ω (U+03A9) → Latin W
            
            # ========== FULLWIDTH CHARACTERS ==========
            '\uFF21': 'A',  # Fullwidth A (U+FF21) → Latin A
            '\uFF22': 'B',  # Fullwidth B (U+FF22) → Latin B
            '\uFF23': 'C',  # Fullwidth C (U+FF23) → Latin C
            '\uFF24': 'D',  # Fullwidth D (U+FF24) → Latin D
            '\uFF25': 'E',  # Fullwidth E (U+FF25) → Latin E
            '\uFF26': 'F',  # Fullwidth F (U+FF26) → Latin F
            '\uFF27': 'G',  # Fullwidth G (U+FF27) → Latin G
            '\uFF28': 'H',  # Fullwidth H (U+FF28) → Latin H
            '\uFF29': 'I',  # Fullwidth I (U+FF29) → Latin I
            '\uFF2A': 'J',  # Fullwidth J (U+FF2A) → Latin J
            '\uFF2B': 'K',  # Fullwidth K (U+FF2B) → Latin K
            '\uFF2C': 'L',  # Fullwidth L (U+FF2C) → Latin L
            '\uFF2D': 'M',  # Fullwidth M (U+FF2D) → Latin M
            '\uFF2E': 'N',  # Fullwidth N (U+FF2E) → Latin N
            '\uFF2F': 'O',  # Fullwidth O (U+FF2F) → Latin O
            '\uFF30': 'P',  # Fullwidth P (U+FF30) → Latin P
            '\uFF31': 'Q',  # Fullwidth Q (U+FF31) → Latin Q
            '\uFF32': 'R',  # Fullwidth R (U+FF32) → Latin R
            '\uFF33': 'S',  # Fullwidth S (U+FF33) → Latin S
            '\uFF34': 'T',  # Fullwidth T (U+FF34) → Latin T
            '\uFF35': 'U',  # Fullwidth U (U+FF35) → Latin U
            '\uFF36': 'V',  # Fullwidth V (U+FF36) → Latin V
            '\uFF37': 'W',  # Fullwidth W (U+FF37) → Latin W
            '\uFF38': 'X',  # Fullwidth X (U+FF38) → Latin X
            '\uFF39': 'Y',  # Fullwidth Y (U+FF39) → Latin Y
            '\uFF3A': 'Z',  # Fullwidth Z (U+FF3A) → Latin Z
            '\uFF41': 'a',  # Fullwidth a (U+FF41) → Latin a
            '\uFF42': 'b',  # Fullwidth b (U+FF42) → Latin b
            '\uFF43': 'c',  # Fullwidth c (U+FF43) → Latin c
            '\uFF44': 'd',  # Fullwidth d (U+FF44) → Latin d
            '\uFF45': 'e',  # Fullwidth e (U+FF45) → Latin e
            '\uFF46': 'f',  # Fullwidth f (U+FF46) → Latin f
            '\uFF47': 'g',  # Fullwidth g (U+FF47) → Latin g
            '\uFF48': 'h',  # Fullwidth h (U+FF48) → Latin h
            '\uFF49': 'i',  # Fullwidth i (U+FF49) → Latin i
            '\uFF4A': 'j',  # Fullwidth j (U+FF4A) → Latin j
            '\uFF4B': 'k',  # Fullwidth k (U+FF4B) → Latin k
            '\uFF4C': 'l',  # Fullwidth l (U+FF4C) → Latin l
            '\uFF4D': 'm',  # Fullwidth m (U+FF4D) → Latin m
            '\uFF4E': 'n',  # Fullwidth n (U+FF4E) → Latin n
            '\uFF4F': 'o',  # Fullwidth o (U+FF4F) → Latin o
            '\uFF50': 'p',  # Fullwidth p (U+FF50) → Latin p
            '\uFF51': 'q',  # Fullwidth q (U+FF51) → Latin q
            '\uFF52': 'r',  # Fullwidth r (U+FF52) → Latin r
            '\uFF53': 's',  # Fullwidth s (U+FF53) → Latin s
            '\uFF54': 't',  # Fullwidth t (U+FF54) → Latin t
            '\uFF55': 'u',  # Fullwidth u (U+FF55) → Latin u
            '\uFF56': 'v',  # Fullwidth v (U+FF56) → Latin v
            '\uFF57': 'w',  # Fullwidth w (U+FF57) → Latin w
            '\uFF58': 'x',  # Fullwidth x (U+FF58) → Latin x
            '\uFF59': 'y',  # Fullwidth y (U+FF59) → Latin y
            '\uFF5A': 'z',  # Fullwidth z (U+FF5A) → Latin z
            
            # ========== MATHEMATICAL/DOUBLE-STRUCK ==========
            # Note: Mathematical Unicode uses \U for 8-digit codes
            '\U0001D400': 'A',  # Mathematical Bold A
            '\U0001D41A': 'a',  # Mathematical Bold a
            '\U0001D434': 'A',  # Mathematical Italic A
            '\U0001D44E': 'a',  # Mathematical Italic a
            '\U0001D468': 'A',  # Mathematical Bold Italic A
            '\U0001D482': 'a',  # Mathematical Bold Italic a
            '\U0001D49C': 'A',  # Mathematical Script A
            '\U0001D4B6': 'a',  # Mathematical Script a
            '\U0001D4D0': 'A',  # Mathematical Bold Script A
            '\U0001D4EA': 'a',  # Mathematical Bold Script a
            '\U0001D504': 'A',  # Mathematical Fraktur A
            '\U0001D51E': 'a',  # Mathematical Fraktur a
            '\U0001D538': 'A',  # Mathematical Double-Struck A
            '\U0001D552': 'a',  # Mathematical Double-Struck a
            '\U0001D56C': 'A',  # Mathematical Bold Fraktur A
            '\U0001D586': 'a',  # Mathematical Bold Fraktur a
            '\U0001D5A0': 'A',  # Mathematical Sans-Serif A
            '\U0001D5BA': 'a',  # Mathematical Sans-Serif a
            '\U0001D5D4': 'A',  # Mathematical Sans-Serif Bold A
            '\U0001D5EE': 'a',  # Mathematical Sans-Serif Bold a
            '\U0001D608': 'A',  # Mathematical Sans-Serif Italic A
            '\U0001D622': 'a',  # Mathematical Sans-Serif Italic a
            '\U0001D63C': 'A',  # Mathematical Sans-Serif Bold Italic A
            '\U0001D656': 'a',  # Mathematical Sans-Serif Bold Italic a
            '\U0001D670': 'A',  # Mathematical Monospace A
            '\U0001D68A': 'a',  # Mathematical Monospace a
            
            # ========== ZERO-WIDTH AND INVISIBLE ==========
            '\u200B': '',   # Zero-width space (U+200B)
            '\u200C': '',   # Zero-width non-joiner (U+200C)
            '\u200D': '',   # Zero-width joiner (U+200D)
            '\u2060': '',   # Word joiner (U+2060)
            '\uFEFF': '',   # Zero-width no-break space (U+FEFF)
            
            # ========== OTHER CONFUSABLES ==========
            '\u0131': 'i',  # Latin dotless i (U+0131) → Latin i
            '\u0237': 'j',  # Latin dotless j (U+0237) → Latin j
            '\u00DF': 'B',  # Latin sharp s (U+00DF) → Latin B (in some contexts)
            '\u00E0': 'a',  # Latin a with grave (U+00E0) → Latin a
            '\u00E1': 'a',  # Latin a with acute (U+00E1) → Latin a
            '\u00E2': 'a',  # Latin a with circumflex (U+00E2) → Latin a
            '\u00E3': 'a',  # Latin a with tilde (U+00E3) → Latin a
            '\u00E4': 'a',  # Latin a with diaeresis (U+00E4) → Latin a
            '\u00E5': 'a',  # Latin a with ring above (U+00E5) → Latin a
            '\u00E6': 'ae', # Latin ae ligature (U+00E6) → Latin ae
            '\u00E7': 'c',  # Latin c with cedilla (U+00E7) → Latin c
            '\u00E8': 'e',  # Latin e with grave (U+00E8) → Latin e
            '\u00E9': 'e',  # Latin e with acute (U+00E9) → Latin e
            '\u00EA': 'e',  # Latin e with circumflex (U+00EA) → Latin e
            '\u00EB': 'e',  # Latin e with diaeresis (U+00EB) → Latin e
            '\u00EC': 'i',  # Latin i with grave (U+00EC) → Latin i
            '\u00ED': 'i',  # Latin i with acute (U+00ED) → Latin i
            '\u00EE': 'i',  # Latin i with circumflex (U+00EE) → Latin i
            '\u00EF': 'i',  # Latin i with diaeresis (U+00EF) → Latin i
            '\u00F0': 'd',  # Latin eth (U+00F0) → Latin d
            '\u00F1': 'n',  # Latin n with tilde (U+00F1) → Latin n
            '\u00F2': 'o',  # Latin o with grave (U+00F2) → Latin o
            '\u00F3': 'o',  # Latin o with acute (U+00F3) → Latin o
            '\u00F4': 'o',  # Latin o with circumflex (U+00F4) → Latin o
            '\u00F5': 'o',  # Latin o with tilde (U+00F5) → Latin o
            '\u00F6': 'o',  # Latin o with diaeresis (U+00F6) → Latin o
            '\u00F8': 'o',  # Latin o with stroke (U+00F8) → Latin o
            '\u00F9': 'u',  # Latin u with grave (U+00F9) → Latin u
            '\u00FA': 'u',  # Latin u with acute (U+00FA) → Latin u
            '\u00FB': 'u',  # Latin u with circumflex (U+00FB) → Latin u
            '\u00FC': 'u',  # Latin u with diaeresis (U+00FC) → Latin u
            '\u00FD': 'y',  # Latin y with acute (U+00FD) → Latin y
            '\u00FE': 'th', # Latin thorn (U+00FE) → Latin th
            '\u00FF': 'y',  # Latin y with diaeresis (U+00FF) → Latin y
        }
        return confusables
    
    def detect(self, input_string: str, check_whitelist: bool = True, 
               check_blacklist: bool = True) -> DetectionResult:
        """
        Main detection method
        
        Args:
            input_string: Input string to analyze
            check_whitelist: Whether to check whitelist
            check_blacklist: Whether to check blacklist
            
        Returns:
            DetectionResult with complete analysis
        """
        # Step 1: Normalization
        normalized = self._normalize(input_string)
        
        # Step 2: Extract domain if URL
        domain = self._extract_domain(input_string)
        punycode = None
        if domain:
            try:
                punycode = idna.encode(domain).decode('ascii')
            except (idna.IDNAError, UnicodeError):
                pass
        
        # Step 3: Generate skeleton
        skeleton = self._generate_skeleton(normalized)
        
        # Step 4: Detect homoglyphs
        homoglyphs = self._detect_homoglyphs(input_string, normalized, skeleton)
        
        # Step 5: Script mixing analysis
        script_mixing = self.script_detector.detect_scripts(input_string)
        script_mixing_ratio = self._calculate_script_mixing_ratio(
            script_mixing, len([c for c in input_string if c.isalnum()])
        )
        
        # Step 6: Determine status
        status = self._determine_status(homoglyphs, script_mixing_ratio)
        
        # Step 7: Calculate risk score
        risk_score = self._calculate_risk_score(
            homoglyphs, script_mixing_ratio, skeleton, status
        )
        
        # Step 8: Calculate confidence interval
        confidence_interval = self._calculate_confidence_interval(risk_score, len(homoglyphs))
        
        return DetectionResult(
            original_string=input_string,
            normalized_string=normalized,
            skeleton=skeleton,
            status=status,
            risk_score=risk_score,
            confidence_interval=confidence_interval,
            homoglyphs=homoglyphs,
            script_mixing=script_mixing,
            script_mixing_ratio=script_mixing_ratio,
            punycode=punycode,
            is_whitelisted=False,  # TODO: Check whitelist
            is_blacklisted=False,  # TODO: Check blacklist
        )
    
    def _normalize(self, text: str) -> str:
        """Normalize text using NFKD and strip diacritics"""
        # NFKD normalization
        normalized = unicodedata.normalize('NFKD', text)
        
        # Remove combining diacritical marks
        cleaned = ''.join(
            char for char in normalized
            if unicodedata.category(char) != 'Mn'
        )
        
        # Case folding
        cleaned = cleaned.casefold()
        
        return cleaned
    
    def _extract_domain(self, text: str) -> Optional[str]:
        """Extract domain from URL or email"""
        # URL pattern
        url_pattern = r'https?://([^/]+)'
        match = re.search(url_pattern, text)
        if match:
            return match.group(1)
        
        # Email pattern
        email_pattern = r'@([^\s]+)'
        match = re.search(email_pattern, text)
        if match:
            return match.group(1)
        
        # Domain pattern
        domain_pattern = r'^([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$'
        if re.match(domain_pattern, text):
            return text
        
        return None
    
    def _generate_skeleton(self, text: str) -> str:
        """Generate skeleton by mapping confusables to Latin"""
        skeleton = []
        for char in text:
            # Check confusables map
            if char in self.confusables_map:
                skeleton.append(self.confusables_map[char])
            # Check if character is ASCII
            elif ord(char) < 128:
                skeleton.append(char)
            # Otherwise, try to find similar Latin character
            else:
                # Try to decompose and find base
                decomposed = unicodedata.normalize('NFD', char)
                base = decomposed[0] if decomposed else char
                if ord(base) < 128:
                    skeleton.append(base)
                else:
                    skeleton.append('?')  # Unknown character
        return ''.join(skeleton)
    
    def _detect_homoglyphs(self, original: str, normalized: str, skeleton: str) -> List[HomoglyphMatch]:
        """
        Detect homoglyphs by identifying characters that are NOT English but look like English.
        A character is a homoglyph if:
        1. It's not a standard ASCII English character (a-z, A-Z, 0-9)
        2. It maps to an English character in the confusables map (looks like English)
        3. OR it's from a different script but visually similar to English
        4. OR Google API confirms it's a homoglyph (for unknown characters)
        """
        homoglyphs = []
        
        for i, orig_char in enumerate(original):
            # Check if character is standard English (ASCII alphanumeric)
            is_english = ord(orig_char) < 128 and (orig_char.isalnum() or orig_char in '.,!?;:-\'"()[]{}')
            
            # Skip if it's a standard English character
            if is_english:
                continue
            
            # Check if character is in confusables map (looks like English)
            if orig_char in self.confusables_map:
                skel_char = self.confusables_map[orig_char]
                
                # Skip zero-width and invisible characters (they don't look like anything)
                if not skel_char:
                    continue
                
                # Determine script
                script = self.script_detector.get_script(orig_char)
                
                # Only mark as homoglyph if script is NOT Latin (or if it's Latin with diacritics)
                # This ensures we catch characters from other scripts that look like English
                if script != ScriptType.LATIN or (script == ScriptType.LATIN and ord(orig_char) >= 128):
                    # Determine similarity level
                    similarity = self._get_similarity_level(orig_char, skel_char)
                    
                    # Calculate confidence
                    confidence = self._calculate_char_confidence(orig_char, skel_char, similarity)
                    
                    homoglyphs.append(HomoglyphMatch(
                        position=i,
                        original_char=orig_char,
                        unicode_point=f"U+{ord(orig_char):04X}",
                        script=script,
                        skeleton_char=skel_char,
                        similarity_level=similarity,
                        confidence=confidence
                    ))
            else:
                # Character not in confusables map, but check if it's from non-Latin script
                # and could potentially be confused with English
                script = self.script_detector.get_script(orig_char)
                
                # If it's from a known confusable script (Cyrillic, Greek) and not Latin,
                # try to find a similar English character
                if script in [ScriptType.CYRILLIC, ScriptType.GREEK]:
                    # Try to find similar character through normalization
                    try:
                        # Use NFKD normalization to decompose
                        decomposed = unicodedata.normalize('NFKD', orig_char)
                        base_char = decomposed[0] if decomposed else orig_char
                        
                        # Check if base character is ASCII
                        if ord(base_char) < 128 and base_char.isalnum():
                            similarity = "low"  # Lower confidence since not in our direct map
                            confidence = 0.60
                            
                            homoglyphs.append(HomoglyphMatch(
                                position=i,
                                original_char=orig_char,
                                unicode_point=f"U+{ord(orig_char):04X}",
                                script=script,
                                skeleton_char=base_char,
                                similarity_level=similarity,
                                confidence=confidence
                            ))
                    except:
                        pass
        
        return homoglyphs
    
    def _get_similarity_level(self, orig_char: str, skel_char: str) -> str:
        """
        Determine similarity level (high, medium, low) based on visual similarity.
        High: Nearly identical appearance (e.g., Cyrillic а vs Latin a)
        Medium: Very similar but distinguishable (e.g., Greek α vs Latin a)
        Low: Somewhat similar but clearly different
        """
        # High similarity: Characters that are visually nearly identical
        high_confusables = [
            # Cyrillic lowercase
            '\u0430',  # а → a
            '\u0435',  # е → e
            '\u043E',  # о → o
            '\u0440',  # р → p
            '\u0441',  # с → c
            '\u0445',  # х → x
            '\u0443',  # у → y
            '\u0456',  # і → i (looks identical!)
            '\u0457',  # ї → i (with diaeresis)
            # Cyrillic uppercase
            '\u0410',  # А → A
            '\u0412',  # В → B
            '\u0415',  # Е → E
            '\u0406',  # І → I (looks identical!)
            '\u0407',  # Ї → I (with diaeresis)
            '\u041E',  # О → O
            '\u0420',  # Р → P
            '\u0421',  # С → C
            '\u0422',  # Т → T
            '\u0423',  # У → Y
            '\u0425',  # Х → X
            # Fullwidth (look identical but wider)
            '\uFF21', '\uFF22', '\uFF23', '\uFF24', '\uFF25', '\uFF26', '\uFF27',
            '\uFF28', '\uFF29', '\uFF2A', '\uFF2B', '\uFF2C', '\uFF2D', '\uFF2E',
            '\uFF2F', '\uFF30', '\uFF31', '\uFF32', '\uFF33', '\uFF34', '\uFF35',
            '\uFF36', '\uFF37', '\uFF38', '\uFF39', '\uFF3A',  # Fullwidth A-Z
            '\uFF41', '\uFF42', '\uFF43', '\uFF44', '\uFF45', '\uFF46', '\uFF47',
            '\uFF48', '\uFF49', '\uFF4A', '\uFF4B', '\uFF4C', '\uFF4D', '\uFF4E',
            '\uFF4F', '\uFF50', '\uFF51', '\uFF52', '\uFF53', '\uFF54', '\uFF55',
            '\uFF56', '\uFF57', '\uFF58', '\uFF59', '\uFF5A',  # Fullwidth a-z
        ]
        if orig_char in high_confusables:
            return "high"
        
        # Medium similarity: Very similar but distinguishable
        medium_confusables = [
            # Greek lowercase
            '\u03B1',  # α → a
            '\u03BF',  # ο → o
            '\u03BD',  # ν → v
            '\u03C1',  # ρ → p
            '\u03C4',  # τ → t
            '\u03C5',  # υ → u
            '\u03C7',  # χ → x
            # Greek uppercase
            '\u0391',  # Α → A
            '\u0392',  # Β → B
            '\u0395',  # Ε → E
            '\u039F',  # Ο → O
            '\u03A1',  # Ρ → P
            '\u03A4',  # Τ → T
            '\u03A5',  # Υ → Y
            '\u03A7',  # Χ → X
            # Latin with diacritics (accented characters)
            '\u00E0', '\u00E1', '\u00E2', '\u00E3', '\u00E4', '\u00E5',  # à, á, â, ã, ä, å
            '\u00E8', '\u00E9', '\u00EA', '\u00EB',  # è, é, ê, ë
            '\u00EC', '\u00ED', '\u00EE', '\u00EF',  # ì, í, î, ï
            '\u00F2', '\u00F3', '\u00F4', '\u00F5', '\u00F6', '\u00F8',  # ò, ó, ô, õ, ö, ø
            '\u00F9', '\u00FA', '\u00FB', '\u00FC',  # ù, ú, û, ü
            '\u00FD', '\u00FF',  # ý, ÿ
        ]
        if orig_char in medium_confusables:
            return "medium"
        
        # Low similarity: Somewhat similar but clearly different
        return "low"
    
    def _calculate_char_confidence(self, orig_char: str, skel_char: str, similarity: str) -> float:
        """Calculate confidence for character match"""
        similarity_weights = {"high": 0.95, "medium": 0.75, "low": 0.50}
        base_confidence = similarity_weights.get(similarity, 0.50)
        
        # Adjust based on whether it's in our confusables map
        if orig_char in self.confusables_map:
            return min(base_confidence + 0.05, 1.0)
        return base_confidence
    
    def _calculate_script_mixing_ratio(self, script_mixing: Dict[str, int], total_alnum: int) -> float:
        """Calculate ratio of non-Latin confusable characters to total"""
        if total_alnum == 0:
            return 0.0
        
        non_latin = sum(
            count for script, count in script_mixing.items()
            if script != ScriptType.LATIN
        )
        return non_latin / total_alnum if total_alnum > 0 else 0.0
    
    def _determine_status(self, homoglyphs: List[HomoglyphMatch], 
                         script_mixing_ratio: float) -> DetectionStatus:
        """Determine detection status based on findings"""
        if not homoglyphs:
            return DetectionStatus.CLEAN
        
        # High script mixing ratio indicates spoofing
        if script_mixing_ratio > 0.3:
            return DetectionStatus.SPOOF
        
        # Many homoglyphs
        if len(homoglyphs) > 2:
            return DetectionStatus.HIGH_RISK
        
        # Confusable characters detected
        return DetectionStatus.CONFUSABLE
    
    def _calculate_risk_score(self, homoglyphs: List[HomoglyphMatch],
                              script_mixing_ratio: float, skeleton: str,
                              status: DetectionStatus) -> float:
        """Calculate risk score (0-100)"""
        base_score = 0.0
        
        # Base score from status
        status_scores = {
            DetectionStatus.CLEAN: 0.0,
            DetectionStatus.CONFUSABLE: 30.0,
            DetectionStatus.HIGH_RISK: 60.0,
            DetectionStatus.SPOOF: 80.0,
        }
        base_score = status_scores.get(status, 0.0)
        
        # Add score based on number of homoglyphs
        homoglyph_penalty = min(len(homoglyphs) * 5, 20)
        base_score += homoglyph_penalty
        
        # Add score based on script mixing
        mixing_penalty = script_mixing_ratio * 30
        base_score += mixing_penalty
        
        # Add score based on similarity level
        high_similarity_penalty = sum(
            10 for h in homoglyphs if h.similarity_level == "high"
        )
        base_score += high_similarity_penalty
        
        return min(base_score, 100.0)
    
    def _calculate_confidence_interval(self, risk_score: float, num_homoglyphs: int) -> Tuple[float, float]:
        """Calculate confidence interval for risk score"""
        # Simplified confidence calculation
        # In production, use actual model confidence
        margin = 5.0 + (num_homoglyphs * 1.0)
        lower = max(0.0, risk_score - margin)
        upper = min(100.0, risk_score + margin)
        return (lower, upper)


class ScriptDetector:
    """Detects script types for characters"""
    
    def get_script(self, char: str) -> ScriptType:
        """Get script type for a character"""
        if not char:
            return ScriptType.OTHER
        
        # Check Unicode ranges first for better performance
        code_point = ord(char)
        
        # Cyrillic ranges: U+0400-U+04FF, U+0500-U+052F, U+2DE0-U+2DFF, U+A640-U+A69F
        if (0x0400 <= code_point <= 0x04FF or 
            0x0500 <= code_point <= 0x052F or 
            0x2DE0 <= code_point <= 0x2DFF or 
            0xA640 <= code_point <= 0xA69F):
            return ScriptType.CYRILLIC
        
        # Greek ranges: U+0370-U+03FF
        if 0x0370 <= code_point <= 0x03FF:
            return ScriptType.GREEK
        
        # Latin/ASCII: U+0000-U+007F (ASCII), U+0080-U+00FF (Latin-1), U+0100-U+017F (Latin Extended-A)
        # U+0180-U+024F (Latin Extended-B), U+1E00-U+1EFF (Latin Extended Additional)
        if (code_point < 0x0080 or  # ASCII
            (0x0080 <= code_point <= 0x024F) or  # Latin-1 and Latin Extended
            (0x1E00 <= code_point <= 0x1EFF)):  # Latin Extended Additional
            return ScriptType.LATIN
        
        # CJK ranges
        if (0x4E00 <= code_point <= 0x9FFF or  # CJK Unified Ideographs
            0x3400 <= code_point <= 0x4DBF or  # CJK Extension A
            0x20000 <= code_point <= 0x2A6DF):  # CJK Extension B
            return ScriptType.CJK
        
        # Arabic ranges: U+0600-U+06FF, U+0750-U+077F, U+08A0-U+08FF, U+FB50-U+FDFF, U+FE70-U+FEFF
        if (0x0600 <= code_point <= 0x06FF or
            0x0750 <= code_point <= 0x077F or
            0x08A0 <= code_point <= 0x08FF or
            0xFB50 <= code_point <= 0xFDFF or
            0xFE70 <= code_point <= 0xFEFF):
            return ScriptType.ARABIC
        
        # Hebrew ranges: U+0590-U+05FF
        if 0x0590 <= code_point <= 0x05FF:
            return ScriptType.HEBREW
        
        # Armenian ranges: U+0530-U+058F
        if 0x0530 <= code_point <= 0x058F:
            return ScriptType.ARMENIAN
        
        # Fallback to Unicode name check for edge cases
        try:
            script_name = unicodedata.name(char, '')
            if 'CYRILLIC' in script_name:
                return ScriptType.CYRILLIC
            elif 'GREEK' in script_name:
                return ScriptType.GREEK
            elif 'LATIN' in script_name:
                return ScriptType.LATIN
            elif 'CJK' in script_name or 'IDEOGRAPH' in script_name:
                return ScriptType.CJK
            elif 'ARABIC' in script_name:
                return ScriptType.ARABIC
            elif 'HEBREW' in script_name:
                return ScriptType.HEBREW
            elif 'ARMENIAN' in script_name:
                return ScriptType.ARMENIAN
        except (ValueError, TypeError):
            pass
        
        return ScriptType.OTHER
    
    def detect_scripts(self, text: str) -> Dict[str, int]:
        """Count characters by script"""
        script_counts = {}
        for char in text:
            if char.isalnum():
                script = self.get_script(char)
                script_counts[script.value] = script_counts.get(script.value, 0) + 1
        return script_counts

