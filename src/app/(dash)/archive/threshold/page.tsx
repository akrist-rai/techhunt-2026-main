// Chapter 8 ("After Laughter Died") step one — a deliberately "old syntax"
// relic page: table layout, <font>/<marquee>, and a real HTML comment
// pointing toward /robots.txt. Rendered via a raw HTML string (not JSX)
// specifically so the comment survives into the actual page source for a
// player doing View Source — JSX comments never reach the DOM at all, and
// this component never interpolates anything besides this fixed string, so
// dangerouslySetInnerHTML carries no injection risk here.
const HTML = `
<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tbody>
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table width="600" cellpadding="12" cellspacing="0" border="1" bordercolor="#000080" style="background:#ffffff;max-width:100%;">
          <tbody>
            <tr style="background:#000080;">
              <td>
                <font color="#ffffff" face="Times New Roman, serif" size="4">
                  <b>~ The Threshold ~</b>
                </font>
              </td>
            </tr>
            <tr>
              <td>
                <font face="Times New Roman, serif" color="#000000">
                  Under construction since before you were looking. The
                  builders rested here, between what was already written and
                  whatever comes after it.
                </font>
                <hr>
                <font face="Times New Roman, serif" color="#000000" size="2">
                  This page does not link anywhere. Some doors don't have
                  handles &mdash; they have hinges instead.
                </font>
                <br><br>
                <marquee scrollamount="3">knock just right and the walls answer back</marquee>
                <!-- She left traces in places neither fully open nor closed.
                     Check what the crawlers are told to skip: /robots.txt -->
              </td>
            </tr>
          </tbody>
        </table>
      </td>
    </tr>
  </tbody>
</table>
`;

export default function ThresholdPage() {
  return (
    <div
      className="fixed inset-0 z-50 overflow-auto bg-[#c0c0c0]"
      // eslint-disable-next-line react/no-danger -- static string, see comment above
      dangerouslySetInnerHTML={{ __html: HTML }}
    />
  );
}
