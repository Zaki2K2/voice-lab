// Some browser extensions tag the document before React attaches to it.
// Remove only the known extension markers and leave other differences visible.
const markedElements = document.querySelectorAll("[bis_skin_checked], [bis_register]");

if (markedElements.length) {
  for (const element of markedElements) {
    element.removeAttribute("bis_skin_checked");
    element.removeAttribute("bis_register");
  }

  const processedMarker = /^__processed_[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}__$/i;
  for (const element of [document.documentElement, document.body]) {
    for (const name of element.getAttributeNames()) {
      if (processedMarker.test(name)) element.removeAttribute(name);
    }
  }
}
