export const entryHead = '<link rel="stylesheet" href="/preview-entry.css?v=1"><script src="/preview-entry.js?v=1" defer></script>';
export const entryDialog = `<dialog class="preview-entry" id="visitor-preview">
 <button type="button" class="preview-dismiss" aria-label="Close preview options">×</button>
 <p class="preview-label">YOUR DIGITAL LEARNING WALL</p>
 <h2>How would you like to explore?</h2>
 <p>Try the 8th Grade Math Word Wall for one hour. Explore any standard and look for the brown and yellow question marks for tips.</p>
 <div class="preview-choices">
  <a class="preview-login" href="/account?mode=login">Log in</a>
  <button type="button" data-preview-form="start">Explore free for one hour</button>
 </div>
 <form id="preview-start" action="/api/preview/start" method="post" hidden>
  <label>Email address<input name="email" type="email" maxlength="254" autocomplete="email" required></label>
  <input type="hidden" name="newsletter" value="yes"><p class="newsletter-consent">By starting this preview, you will receive the Your Digital Learning Wall newsletter, instructional resources and live-event updates. Unsubscribe any time. <a href="/privacy">Privacy Policy</a>.</p>
  <p>Plan to finish in one sitting. Your hour starts when you enter. Each email and browser can start one preview. If you lose access, use Request help.</p>
  <button type="submit">Start my preview</button>
 </form>
 <form id="preview-support" action="/api/preview/help" method="post" hidden>
  <label>Email address<input name="email" type="email" maxlength="254" autocomplete="email" required></label>
  <label>Short message<textarea name="message" maxlength="500" rows="3" required></textarea></label>
  <button type="submit">Send message</button>
 </form>
 <p id="preview-entry-status" role="status"></p>
 <div class="preview-links"><button type="button" data-preview-form="support">Request help</button><button type="button" class="preview-keep">Keep browsing</button></div>
</dialog>
<button class="preview-reopen" id="preview-reopen" type="button">Explore the Word Wall</button>`;
