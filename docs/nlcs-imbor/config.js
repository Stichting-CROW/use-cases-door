//@ts-check
/**
 * @typedef {Object} RequirementReference - A reference to where a RFC 2119 requirement was written.
 * @property {string} textContent - The context in which the reference appears
 * @property {string} contextId - The html-id of the reference
 * @property {string} sectionId - The html-id of the section
 * @property {string} sectionTitle - The title of the section
 * @property {string=} sectionNumber - The number of the section
 */

/** This function adds an index of RFC 2119 keywords to the document.
 *
 * Requires:
   <section class="">
      <h2>Index van eisen</h2>
      <ol class="toc toc-column toc-labeled" id="index-of-requirements"></ol>
    </section>
 */
function indexOfRequirements(config) {
  const ul = document.querySelector("#index-of-requirements");
  if (!ul) return;

  const requirements = document.querySelectorAll(
    "section:not(#conformance) em.rfc2119"
  );

  /** @type {Record<string, RequirementReference[]>} */
  const requirementsPerSection = {};

  requirements.forEach((requirementElem, n) => {
    const parentElem = requirementElem.parentElement;
    if (!parentElem) return;
    if (!parentElem.id)
      //@ts-ignore
      parentElem.id = `requirement-${requirementElem.textContent.toLowerCase()}-${n}`;

    const sectionElem = requirementElem.closest("section");
    if (!sectionElem) return;
    const headerElem = sectionElem.querySelector(".header-wrapper");
    if (!headerElem) return;
    const sectionNumberElem = headerElem.querySelector(".secno");
    const sectionNumberText = sectionNumberElem
      ? sectionNumberElem.textContent || "(unnumbered)"
      : "(unnumbered)";
    const sectionTitle = headerElem.textContent || "";

    if (!requirementsPerSection[sectionNumberText]) {
      requirementsPerSection[sectionNumberText] = [];
    }
    requirementsPerSection[sectionNumberText].push({
      textContent: parentElem.textContent || "",
      contextId: parentElem.id,
      sectionId: sectionElem.id,
      sectionTitle: sectionTitle,
      sectionNumber: sectionNumberText,
    });
  });

  for (const [__, requirements] of Object.entries(requirementsPerSection)) {
    const entryForSection = document.createElement("li");
    entryForSection.innerHTML = `In § <em>${requirements[0].sectionTitle}</em>:`;
    const listForSection = document.createElement("ol");

    for (const requirement of requirements) {
      const li = document.createElement("li");
      li.innerHTML = `<a href="#${requirement.contextId}">${requirement.textContent}</a>`;
      listForSection.appendChild(li);
    }
    entryForSection.appendChild(listForSection);
    ul.appendChild(entryForSection);
  }
}

/** Koppelt de zoekvelden van de filterbare bijlagetabellen (.nlcs-tabelblok).
 *  Filtert rijen op (delen van) de tekst in de eerste kolom.
 */
function wireNlcsFilters() {
  const blocks = document.querySelectorAll(".nlcs-tabelblok");
  blocks.forEach(block => {
    const input = block.querySelector("input.nlcs-filter");
    const table = block.querySelector("table");
    if (!table) return;
    const counter = block.querySelector(".filter-count");
    const body = table.tBodies[0];
    const rows = body ? Array.from(body.rows) : [];

    const update = () => {
      const term = input ? input.value.trim().toLowerCase() : "";
      let count = 0;
      for (const row of rows) {
        const cell = row.cells[0];
        const naam = cell ? cell.textContent.toLowerCase() : "";
        const show = !term || naam.indexOf(term) !== -1;
        row.style.display = show ? "" : "none";
        if (show) count++;
      }
      if (counter) {
        counter.textContent = term
          ? `${count} van ${rows.length} regels`
          : `${rows.length} regels`;
      }
    };

    if (input) input.addEventListener("input", update);
    update();
  });
}

var respecConfig = {
  specStatus: "DRAFT",
  pubDomain: "use-cases-door",
  shortName: "nlcs-imbor",
  license: "CC-BY",
  subtitle: "Harmonisatie van ontwerp- en beheerstandaarden",
  lint: { "no-unused-dfns": false },
  editors: [
    {
      name: "Elisabeth de Vries",
      company: "CROW",
    },
  ],
  github: "https://github.com/Stichting-CROW/use-cases-door",
  postProcess: [indexOfRequirements, wireNlcsFilters],
  hypothesisComments: false,

  localBiblio: {
    "NEN2660-2": {
      title: "Regels voor informatiemodellering van de gebouwde omgeving - Deel 2: Praktische configuratie, extensie en implementatie van deel 1",
      authors: ["NEN"],
      date: "2022",
      publisher: "NEN",
      href: "https://www.nen.nl/nen-2660-2-2022-nl-291667",
    },
    "DOOR-referentiearchitectuur": {
      title: "DOOR-referentiearchitectuur",
      authors: ["CROW"],
      publisher: "CROW",
      href: "https://docs.crow.nl/referentie-architectuur/framework/",
    },
    "Ontology-alignment-whitepaper": {
      title: "Whitepaper Ontology alignment",
      authors: ["CROW"],
      publisher: "CROW",
      href: "https://docs.crow.nl/ontology-alignment/whitepaper/",
    },
  },
};
