(function () {
  var list = document.getElementById("list");

  function render(s) {
    list.innerHTML = "";
    Object.keys(YTF_DEFAULTS).forEach(function (key) {
      var row = document.createElement("label");
      row.className = "row" + (key === "enabled" ? " master" : (!s.enabled ? " disabled" : ""));
      var text = document.createElement("span");
      text.textContent = YTF_LABELS[key];
      var sw = document.createElement("span");
      sw.className = "switch";
      var input = document.createElement("input");
      input.type = "checkbox";
      input.checked = !!s[key];
      input.addEventListener("change", function () {
        s[key] = input.checked;
        var o = {}; o[key] = input.checked;
        api.storage.local.set(o);
        if (key === "enabled") render(s);
      });
      var slider = document.createElement("span");
      slider.className = "slider";
      sw.appendChild(input); sw.appendChild(slider);
      row.appendChild(text); row.appendChild(sw);
      list.appendChild(row);
    });
  }

  ytfLoad().then(function (s) { render(Object.assign({}, YTF_DEFAULTS, s)); });
})();
