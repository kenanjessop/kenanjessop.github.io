(()=>{"use strict";const contexts={
"web-design":["Custom website design or redesign","", ""],
"ecommerce":["E-commerce storefront","Online Store","Online store"],
"seo":["Technical SEO and local search","",""],
"digital-content":["Digital content and organic landing pages","",""],
"analytics":["Analytics configuration and reporting","",""],
"website-care":["Website care and updates","",""],
"custom-development":["Custom web application discovery","Custom Development","Custom web application"],
"automation":["Automation discovery","",""]
};const key=new URLSearchParams(location.search).get("service");if(!Object.prototype.hasOwnProperty.call(contexts,key))return;const form=document.getElementById("leadForm");if(!form)return;const [name,pkg,site]=contexts[key],f=form.elements;const set=(e,value)=>{if(e&&value&&[...e.options].some(o=>o.value===value))e.value=value;};set(f.request_type,"Project quote");if(!f.package.value)set(f.package,pkg);if(!f.site_type.value)set(f.site_type,site);if(!f.message.value.trim())f.message.value="I'm interested in "+name+".\n";})();
