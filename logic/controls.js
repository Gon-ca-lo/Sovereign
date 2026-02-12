  // ============ //
 // === KEYS === //
// ============ //

document.addEventListener('keydown', (event) => {
  // disable during txt inputs
  if (event.target.tagName === 'INPUT' || 
      event.target.tagName === 'TEXTAREA' || 
      event.target.isContentEditable) {
    return;
  }

  let targetButtonId = null;

  // Tab and Shift+Tab
  if (event.key === 'Tab') {
    if (event.shiftKey) {
      targetButtonId = 'faction';
    } else {
      targetButtonId = 'character';
    }
    event.preventDefault(); // stop browser from focusing next element
  } 
  // normal keys
  else {
    const key = event.key.toLowerCase(); // normalize to lowercase

    switch (key) {
      case '1': targetButtonId = 'research';     break;
      case '2': targetButtonId = 'production';   break;
      case '3': targetButtonId = 'resources';    break;
      case '4': targetButtonId = 'politics';     break;
      case '5': targetButtonId = 'diplomacy';    break;
      case '6': targetButtonId = 'security';     break;
      case '7': targetButtonId = 'underworld';   break;
      case '8': targetButtonId = 'expeditions';  break;
      // backslash (\), it's written \\ due to sintax sensitivity
      case '\\': targetButtonId = 'decisions'; break;
      // spacebar
      case ' ': targetButtonId = 'end-turn';
        event.preventDefault(); // prevent page scroll
        break;
      case 'x':
        targetButtonId = 'mods';
        break;
      // futurely, use ESC key, for now CAPS
      case 'CapsLock': targetButtonId = 'settings'; break;
      case 'h':
        targetButtonId = 'help';
        break;
      case 'c':
        targetButtonId = 'inbox';
        break;
      case 'v':
        targetButtonId = 'news';
        break;
      case 'z':
        targetButtonId = 'store';
        break;

      // next > & prev <
      case '<': targetButtonId = 'previous'; break;
      case '>': targetButtonId = 'next'; break;

      default:
        return; // Ignore all other keys
    }
  }

  // if we found a target, trigger btn
  if (targetButtonId) {
    const button = document.getElementById(`${targetButtonId}-btn`);
    if (button) {
      // visual feedback (flash effect)
      button.classList.add('btn-key-animation');
      button.click();
      setTimeout(() => button.classList.remove('btn-key-animation'), 300);
    } else {
      console.warn(`No button found for: ${targetButtonId}-btn`);
    }
  }
});