/* THE PICTURES BESIDE PEOPLE'S NAMES: what the shell hands of the list last read for each view ("team", "org"), a data address of JPEG bytes
   by the person's pseudonym. Nothing else is drawn as one: a round keeps its initials until a picture is here, and wherever there is none. */
(function () {
  "use strict";
  const JPEG = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;
  const kept = { team: {}, org: {} }, digest = { team: "", org: "" };
  let ver = 0;
  window.STUDIO_FACES = {
    /* Changes whenever a drawn face would, for a list that redraws only what changed. */
    get ver() { return ver; },
    /* A round's inside: the person's picture, else `inner`. */
    in(view, person, inner) { const url = kept[view][person]; return url ? '<img alt="" src="' + url + '">' : inner; }, /* plant:faces-page-drawn */
    /* Asked once a list is read; true where what is drawn changes. */
    async load(view, again) {
      const API = window.STUDIO;
      if (!API || !API.peoplePictures) return false;
      let r = null;
      try { r = await API.peoplePictures(view, digest[view]); } catch { r = null; }
      /* A newer list was read while this was asked: asked once more, what is drawn standing until then. */
      if (r && r.pictures === null) return again ? false : this.load(view, true); /* plant:faces-page-again */
      if (!r || !r.pictures) return false; /* `same` among them: what is drawn stands */
      const next = {};
      for (const [person, url] of Object.entries(r.pictures)) if (JPEG.test(String(url))) next[person] = url; /* plant:faces-page-checked */
      kept[view] = next;
      digest[view] = String(r.digest || "");
      ver++;
      return true;
    }
  };
})();
