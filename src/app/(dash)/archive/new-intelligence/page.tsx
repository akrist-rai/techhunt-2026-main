// Chapter 8 step two — reached via the Disallow entry in /robots.txt. With
// JavaScript on, a lightly-obfuscated inline script overwrites the page
// with a decoy "AI" message (the flashy "new intelligence" the story keeps
// pointing at). With JavaScript off, that script never runs at all, and
// the browser falls back to the <noscript> block instead — the real
// content, plain and unobfuscated, the way the "old syntax" side of this
// threshold always was. Both blocks are static strings with no
// interpolation, so dangerouslySetInnerHTML introduces no injection risk.
const DECOY_SCRIPT = `
(function () {
  var c = [78,111,116,104,105,110,103,32,116,111,32,115,101,101,32,104,101,114,101,46,32,84,104,101,32,109,111,100,101,108,32,105,115,32,115,116,105,108,108,32,116,114,97,105,110,105,110,103,46];
  var s = c.map(function (n) { return String.fromCharCode(n); }).join("");
  var el = document.getElementById("ai-out");
  if (el) el.textContent = s;
})();
`;

export default function NewIntelligencePage() {
  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-black text-green-400 font-mono p-8">
      <p id="ai-out">Initializing model&hellip;</p>
      <script
        // eslint-disable-next-line react/no-danger -- static string, see comment above
        dangerouslySetInnerHTML={{ __html: DECOY_SCRIPT }}
      />
      <noscript>
        <div className="text-hunt-foreground max-w-xl">
          <p className="mb-4">
            No model. No training. Just a threshold where old syntax hands
            off to whatever comes next — and you, reading this without
            letting it run anything on you first.
          </p>
          <p className="font-bold">Flag: Sonder</p>
        </div>
      </noscript>
    </div>
  );
}
