export const controls = `  <section class="preview-controls" aria-label="One-hour preview">
    <span class="preview-clock" id="previewClock" aria-label="Time remaining"></span>
    <button type="button" id="previewTips" aria-pressed="true">Tips on</button>
    <button type="button" id="previewPricing">Membership pricing</button>
    <button type="button" id="previewFinish">End preview</button>
  </section>
`;
export const dialogs = `  <dialog class="preview-dialog preview-welcome" id="previewWelcome" aria-labelledby="previewWelcomeTitle">
    <span class="preview-welcome-kicker">Your one-hour preview</span>
    <h2 id="previewWelcomeTitle">Teach from the Word Wall</h2>
    <p>Explore the 8th-grade math curriculum by topic or TEKS standard. Project a resource for whole-class instruction, teach directly from the site, or give learners their own access for practice and review.</p>
    <div class="preview-welcome-tip">
      <span class="preview-marker-icon" aria-hidden="true">?</span>
      <p><strong>Look for the brown and yellow question marks.</strong> Click one for a detailed explanation of that part of the page. Use <strong>Tips on / Tips off</strong> in the preview toolbar to show or hide them anytime.</p>
    </div>
    <h3>What you can teach with</h3>
    <ul class="preview-welcome-resources">
      <li><strong>Anchor charts with embedded videos.</strong> Project the chart to teach vocabulary and model the work. Open a video right on the page so the class can follow along or learners can replay it on their own.</li>
      <li><strong>Calculator tips with videos.</strong> Watch Karista model the keystrokes step by step. Learners can replay the exact step they need while they work independently.</li>
      <li><strong>Interactive labs and whiteboard.</strong> Project a lab problem and use Writing tools to work through it with the class. The labs address common misconceptions and guide learners through steps when a problem calls for it.</li>
    </ul>
    <h3>Membership pricing</h3>
    <div class="preview-welcome-pricing">
      <p><strong>Parent or homeschool family</strong><br>$12 per month for one learner.</p>
      <p><strong>Teacher classroom</strong><br>Up to 150 learners. First 14 days free, then $24.99 for the next 14 days, then $49.99 per month.</p>
    </div>
    <div class="preview-welcome-action"><button type="button" id="previewExplore" autofocus>Explore the Word Wall</button></div>
  </dialog>
  <dialog class="preview-dialog" id="previewPriceDialog" aria-labelledby="previewPriceTitle">
    <h2 id="previewPriceTitle">Membership pricing</h2>
    <h3>Parent or homeschool family</h3>
    <p><strong>$12 per month</strong> for one learner. Includes access to all included eighth-grade standards. Renews monthly.</p>
    <h3>Teacher classroom membership</h3>
    <p>Classroom access for up to 150 learners.</p>
    <ul><li>First 14 days free</li><li>Then $24.99 for the next 14 days</li><li>Then $49.99 per month, renewing automatically</li></ul>
    <p>Cancel before the next charge to avoid it.</p>
    <form method="dialog"><button>Back to the Word Wall</button></form>
  </dialog>
  <dialog class="preview-dialog" id="previewExit" aria-labelledby="previewExitTitle">
    <h2 id="previewExitTitle">What would help you decide?</h2>
    <p>Choose any answers that apply.</p>
    <form id="previewSurvey"></form>
    <p id="previewSurveyStatus" role="status"></p>
    <p><a href="/account?mode=login">Log in</a> · <a href="/account#preview-help">Request help</a></p>
  </dialog>
  <script type="module" src="tour.js?v=survey2"></script>
`;
