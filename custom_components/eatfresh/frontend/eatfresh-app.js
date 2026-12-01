function e(e,t,i,n){var s,a=arguments.length,o=a<3?t:null===n?n=Object.getOwnPropertyDescriptor(t,i):n;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)o=Reflect.decorate(e,t,i,n);else for(var r=e.length-1;r>=0;r--)(s=e[r])&&(o=(a<3?s(o):a>3?s(t,i,o):s(t,i))||o);return a>3&&o&&Object.defineProperty(t,i,o),o}"function"==typeof SuppressedError&&SuppressedError;const t=globalThis,i=t.ShadowRoot&&(void 0===t.ShadyCSS||t.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,n=Symbol(),s=new WeakMap;let a=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(i&&void 0===e){const i=void 0!==t&&1===t.length;i&&(e=s.get(t)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&s.set(t,e))}return e}toString(){return this.cssText}};const o=(e,...t)=>{const i=1===e.length?e[0]:t.reduce((t,i,n)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[n+1],e[0]);return new a(i,e,n)},r=i?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const i of e.cssRules)t+=i.cssText;return(e=>new a("string"==typeof e?e:e+"",void 0,n))(t)})(e):e,{is:l,defineProperty:d,getOwnPropertyDescriptor:h,getOwnPropertyNames:c,getOwnPropertySymbols:p,getPrototypeOf:f}=Object,u=globalThis,g=u.trustedTypes,m=g?g.emptyScript:"",b=u.reactiveElementPolyfillSupport,v=(e,t)=>e,y={toAttribute(e,t){switch(t){case Boolean:e=e?m:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let i=e;switch(t){case Boolean:i=null!==e;break;case Number:i=null===e?null:Number(e);break;case Object:case Array:try{i=JSON.parse(e)}catch(e){i=null}}return i}},k=(e,t)=>!l(e,t),x={attribute:!0,type:String,converter:y,reflect:!1,useDefault:!1,hasChanged:k};Symbol.metadata??=Symbol("metadata"),u.litPropertyMetadata??=new WeakMap;let w=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=x){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const i=Symbol(),n=this.getPropertyDescriptor(e,i,t);void 0!==n&&d(this.prototype,e,n)}}static getPropertyDescriptor(e,t,i){const{get:n,set:s}=h(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:n,set(t){const a=n?.call(this);s?.call(this,t),this.requestUpdate(e,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??x}static _$Ei(){if(this.hasOwnProperty(v("elementProperties")))return;const e=f(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(v("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(v("properties"))){const e=this.properties,t=[...c(e),...p(e)];for(const i of t)this.createProperty(i,e[i])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,i]of t)this.elementProperties.set(e,i)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const i=this._$Eu(e,t);void 0!==i&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const i=new Set(e.flat(1/0).reverse());for(const e of i)t.unshift(r(e))}else void 0!==e&&t.push(r(e));return t}static _$Eu(e,t){const i=t.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((e,n)=>{if(i)e.adoptedStyleSheets=n.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const i of n){const n=document.createElement("style"),s=t.litNonce;void 0!==s&&n.setAttribute("nonce",s),n.textContent=i.cssText,e.appendChild(n)}})(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){const i=this.constructor.elementProperties.get(e),n=this.constructor._$Eu(e,i);if(void 0!==n&&!0===i.reflect){const s=(void 0!==i.converter?.toAttribute?i.converter:y).toAttribute(t,i.type);this._$Em=e,null==s?this.removeAttribute(n):this.setAttribute(n,s),this._$Em=null}}_$AK(e,t){const i=this.constructor,n=i._$Eh.get(e);if(void 0!==n&&this._$Em!==n){const e=i.getPropertyOptions(n),s="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:y;this._$Em=n;const a=s.fromAttribute(t,e.type);this[n]=a??this._$Ej?.get(n)??a,this._$Em=null}}requestUpdate(e,t,i,n=!1,s){if(void 0!==e){const a=this.constructor;if(!1===n&&(s=this[e]),i??=a.getPropertyOptions(e),!((i.hasChanged??k)(s,t)||i.useDefault&&i.reflect&&s===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,i))))return;this.C(e,t,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:n,wrapped:s},a){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==s||void 0!==a)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),!0===n&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,i]of e){const{wrapped:e}=i,n=this[t];!0!==e||this._$AL.has(t)||void 0===n||this.C(t,void 0,i,n)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[v("elementProperties")]=new Map,w[v("finalized")]=new Map,b?.({ReactiveElement:w}),(u.reactiveElementVersions??=[]).push("2.1.2");const _=globalThis,$=e=>e,S=_.trustedTypes,A=S?S.createPolicy("lit-html",{createHTML:e=>e}):void 0,z="$lit$",E=`lit$${Math.random().toFixed(9).slice(2)}$`,C="?"+E,M=`<${C}>`,T=document,R=()=>T.createComment(""),P=e=>null===e||"object"!=typeof e&&"function"!=typeof e,D=Array.isArray,N="[ \t\n\f\r]",U=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,q=/-->/g,F=/>/g,L=RegExp(`>|${N}(?:([^\\s"'>=/]+)(${N}*=${N}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),O=/'/g,I=/"/g,j=/^(?:script|style|textarea|title)$/i,H=e=>(t,...i)=>({_$litType$:e,strings:t,values:i}),B=H(1),W=H(2),Z=Symbol.for("lit-noChange"),K=Symbol.for("lit-nothing"),G=new WeakMap,V=T.createTreeWalker(T,129);function Y(e,t){if(!D(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==A?A.createHTML(t):t}const X=(e,t)=>{const i=e.length-1,n=[];let s,a=2===t?"<svg>":3===t?"<math>":"",o=U;for(let t=0;t<i;t++){const i=e[t];let r,l,d=-1,h=0;for(;h<i.length&&(o.lastIndex=h,l=o.exec(i),null!==l);)h=o.lastIndex,o===U?"!--"===l[1]?o=q:void 0!==l[1]?o=F:void 0!==l[2]?(j.test(l[2])&&(s=RegExp("</"+l[2],"g")),o=L):void 0!==l[3]&&(o=L):o===L?">"===l[0]?(o=s??U,d=-1):void 0===l[1]?d=-2:(d=o.lastIndex-l[2].length,r=l[1],o=void 0===l[3]?L:'"'===l[3]?I:O):o===I||o===O?o=L:o===q||o===F?o=U:(o=L,s=void 0);const c=o===L&&e[t+1].startsWith("/>")?" ":"";a+=o===U?i+M:d>=0?(n.push(r),i.slice(0,d)+z+i.slice(d)+E+c):i+E+(-2===d?t:c)}return[Y(e,a+(e[i]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),n]};class J{constructor({strings:e,_$litType$:t},i){let n;this.parts=[];let s=0,a=0;const o=e.length-1,r=this.parts,[l,d]=X(e,t);if(this.el=J.createElement(l,i),V.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(n=V.nextNode())&&r.length<o;){if(1===n.nodeType){if(n.hasAttributes())for(const e of n.getAttributeNames())if(e.endsWith(z)){const t=d[a++],i=n.getAttribute(e).split(E),o=/([.?@])?(.*)/.exec(t);r.push({type:1,index:s,name:o[2],strings:i,ctor:"."===o[1]?ne:"?"===o[1]?se:"@"===o[1]?ae:ie}),n.removeAttribute(e)}else e.startsWith(E)&&(r.push({type:6,index:s}),n.removeAttribute(e));if(j.test(n.tagName)){const e=n.textContent.split(E),t=e.length-1;if(t>0){n.textContent=S?S.emptyScript:"";for(let i=0;i<t;i++)n.append(e[i],R()),V.nextNode(),r.push({type:2,index:++s});n.append(e[t],R())}}}else if(8===n.nodeType)if(n.data===C)r.push({type:2,index:s});else{let e=-1;for(;-1!==(e=n.data.indexOf(E,e+1));)r.push({type:7,index:s}),e+=E.length-1}s++}}static createElement(e,t){const i=T.createElement("template");return i.innerHTML=e,i}}function Q(e,t,i=e,n){if(t===Z)return t;let s=void 0!==n?i._$Co?.[n]:i._$Cl;const a=P(t)?void 0:t._$litDirective$;return s?.constructor!==a&&(s?._$AO?.(!1),void 0===a?s=void 0:(s=new a(e),s._$AT(e,i,n)),void 0!==n?(i._$Co??=[])[n]=s:i._$Cl=s),void 0!==s&&(t=Q(e,s._$AS(e,t.values),s,n)),t}class ee{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:i}=this._$AD,n=(e?.creationScope??T).importNode(t,!0);V.currentNode=n;let s=V.nextNode(),a=0,o=0,r=i[0];for(;void 0!==r;){if(a===r.index){let t;2===r.type?t=new te(s,s.nextSibling,this,e):1===r.type?t=new r.ctor(s,r.name,r.strings,this,e):6===r.type&&(t=new oe(s,this,e)),this._$AV.push(t),r=i[++o]}a!==r?.index&&(s=V.nextNode(),a++)}return V.currentNode=T,n}p(e){let t=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}}class te{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,n){this.type=2,this._$AH=K,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Q(this,e,t),P(e)?e===K||null==e||""===e?(this._$AH!==K&&this._$AR(),this._$AH=K):e!==this._$AH&&e!==Z&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>D(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==K&&P(this._$AH)?this._$AA.nextSibling.data=e:this.T(T.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:i}=e,n="number"==typeof i?this._$AC(e):(void 0===i.el&&(i.el=J.createElement(Y(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===n)this._$AH.p(t);else{const e=new ee(n,this),i=e.u(this.options);e.p(t),this.T(i),this._$AH=e}}_$AC(e){let t=G.get(e.strings);return void 0===t&&G.set(e.strings,t=new J(e)),t}k(e){D(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let i,n=0;for(const s of e)n===t.length?t.push(i=new te(this.O(R()),this.O(R()),this,this.options)):i=t[n],i._$AI(s),n++;n<t.length&&(this._$AR(i&&i._$AB.nextSibling,n),t.length=n)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=$(e).nextSibling;$(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}}class ie{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,n,s){this.type=1,this._$AH=K,this._$AN=void 0,this.element=e,this.name=t,this._$AM=n,this.options=s,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=K}_$AI(e,t=this,i,n){const s=this.strings;let a=!1;if(void 0===s)e=Q(this,e,t,0),a=!P(e)||e!==this._$AH&&e!==Z,a&&(this._$AH=e);else{const n=e;let o,r;for(e=s[0],o=0;o<s.length-1;o++)r=Q(this,n[i+o],t,o),r===Z&&(r=this._$AH[o]),a||=!P(r)||r!==this._$AH[o],r===K?e=K:e!==K&&(e+=(r??"")+s[o+1]),this._$AH[o]=r}a&&!n&&this.j(e)}j(e){e===K?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class ne extends ie{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===K?void 0:e}}class se extends ie{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==K)}}class ae extends ie{constructor(e,t,i,n,s){super(e,t,i,n,s),this.type=5}_$AI(e,t=this){if((e=Q(this,e,t,0)??K)===Z)return;const i=this._$AH,n=e===K&&i!==K||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,s=e!==K&&(i===K||n);n&&this.element.removeEventListener(this.name,this,i),s&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class oe{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){Q(this,e)}}const re=_.litHtmlPolyfillSupport;re?.(J,te),(_.litHtmlVersions??=[]).push("3.3.3");const le=globalThis;let de=class extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,i)=>{const n=i?.renderBefore??t;let s=n._$litPart$;if(void 0===s){const e=i?.renderBefore??null;n._$litPart$=s=new te(t.insertBefore(R(),e),e,void 0,i??{})}return s._$AI(e),s})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Z}};de._$litElement$=!0,de.finalized=!0,le.litElementHydrateSupport?.({LitElement:de});const he=le.litElementPolyfillSupport;he?.({LitElement:de}),(le.litElementVersions??=[]).push("4.2.2");const ce=e=>(t,i)=>{void 0!==i?i.addInitializer(()=>{customElements.define(e,t)}):customElements.define(e,t)},pe={attribute:!0,type:String,converter:y,reflect:!1,hasChanged:k},fe=(e=pe,t,i)=>{const{kind:n,metadata:s}=i;let a=globalThis.litPropertyMetadata.get(s);if(void 0===a&&globalThis.litPropertyMetadata.set(s,a=new Map),"setter"===n&&((e=Object.create(e)).wrapped=!0),a.set(i.name,e),"accessor"===n){const{name:n}=i;return{set(i){const s=t.get.call(this);t.set.call(this,i),this.requestUpdate(n,s,e,!0,i)},init(t){return void 0!==t&&this.C(n,void 0,e,t),t}}}if("setter"===n){const{name:n}=i;return function(i){const s=this[n];t.call(this,i),this.requestUpdate(n,s,e,!0,i)}}throw Error("Unsupported decorator location: "+n)};function ue(e){return(t,i)=>"object"==typeof i?fe(e,t,i):((e,t,i)=>{const n=t.hasOwnProperty(i);return t.constructor.createProperty(i,e),n?Object.getOwnPropertyDescriptor(t,i):void 0})(e,t,i)}function ge(e){return ue({...e,state:!0,attribute:!1})}function me(e,t){return(t,i,n)=>((e,t,i)=>(i.configurable=!0,i.enumerable=!0,Reflect.decorate&&"object"!=typeof t&&Object.defineProperty(e,t,i),i))(t,i,{get(){return(t=>t.renderRoot?.querySelector(e)??null)(this)}})}let be=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};const ve={},ye=(e=>(...t)=>({_$litDirective$:e,values:t}))(class extends be{constructor(){super(...arguments),this.key=K}render(e,t){return this.key=e,t}update(e,[t,i]){return t!==this.key&&(((e,t=ve)=>{e._$AH=t})(e),this.key=t),i}});const ke=new class{constructor(){this.host=null,this.scroller=null,this.hass=null,this.prefix="/eatfresh-neu"}get zone(){return this.hass?.config?.time_zone}scrollY(){return this.scroller?.scrollTop??0}scrollTo(e){this.scroller?.scrollTo(0,e)}lockScroll(e){this.scroller&&(this.scroller.style.overflowY=e?"hidden":"")}toggleMenu(){this.host?.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}leave(e){history.pushState(null,"",e),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}},xe={menu:W`<path d="M3 7h18M3 12h18M3 17h18"/>`,search:W`<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>`,plus:W`<path d="M12 4.5v15M4.5 12h15"/>`,minus:W`<path d="M4.5 12h15"/>`,x:W`<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>`,check:W`<path d="M4.5 12.5l5 5L19.5 7"/>`,back:W`<path d="M15 4.5 7.5 12l7.5 7.5"/>`,right:W`<path d="M9 4.5l7.5 7.5L9 19.5"/>`,arrow:W`<path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5"/>`,heart:W`<path d="M12 20.5 3.5 12a5 5 0 0 1 0-7 5 5 0 0 1 7 0L12 6.5 13.5 5a5 5 0 0 1 7 0 5 5 0 0 1 0 7z"/>`,home:W`<path d="M4 20.5v-10l8-6.5 8 6.5v10z"/><path d="M10 20.5V14h4v6.5"/>`,calendar:W`<path d="M3.5 5.5h17v15h-17zM3.5 10.5h17M8 3v5M16 3v5"/>`,cards:W`<path d="M3.5 9h17v11.5h-17z"/><path d="M6 9V5h7v4M7.5 13.5h9M7.5 17h5"/>`,basket:W`<path d="M3.5 9.5h17l-2 11h-13z"/><path d="M8.5 9.5 11 3.5M15.5 9.5 13 3.5"/>`,more:W`<path d="M4 10.5h3v3H4zM10.5 10.5h3v3h-3zM17 10.5h3v3h-3z" fill="currentColor" stroke="none"/>`,note:W`<path d="M4.5 19.5l1-4.5L16 4.5l3.5 3.5L9 18.5z"/><path d="M13.5 7l3.5 3.5"/>`,trash:W`<path d="M4 7h16M9.5 7V4h5v3M6 7l1 13.5h10L18 7"/>`,move:W`<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>`,refresh:W`<path d="M20 4.5V10h-5.5M4 19.5V14h5.5"/><path d="M5 10a7.5 7.5 0 0 1 12.5-3l2.5 3M19 14a7.5 7.5 0 0 1-12.5 3L4 14"/>`,external:W`<path d="M13.5 4.5h6v6M19.5 4.5 10.5 13.5M17.5 14v5.5h-13v-13H10"/>`},we=(e,t="")=>B`<svg class="ic ${t}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${xe[e]}</svg>`,_e=o`
  :host {
    display: block;
    color: var(--ef-ink);
    font-family: var(--ef-font);
    font-size: 16px;
    line-height: 1.4;
  }
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  h1,
  h2,
  h3,
  p,
  ul,
  ol {
    margin: 0;
    padding: 0;
  }
  h1,
  h2,
  h3 {
    font-size: inherit;
    font-weight: inherit;
  }
  ul,
  ol {
    list-style: none;
  }
  a {
    color: inherit;
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
  }
  button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    border-radius: 0;
    padding: 0;
    margin: 0;
    cursor: pointer;
    text-align: inherit;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  input {
    font: inherit;
    color: inherit;
    caret-color: var(--ef-red);
  }
  ::selection {
    background: var(--ef-senf);
    color: var(--ef-on-senf);
  }
  :focus {
    outline: none;
  }
  :focus-visible {
    outline: 3px solid var(--ef-focus, var(--ef-ink));
    outline-offset: 2px;
  }
  
  h1[tabindex="-1"]:focus-visible {
    outline: none;
  }
  [hidden] {
    display: none !important;
  }
  .ic {
    width: 24px;
    height: 24px;
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: butt;
    stroke-linejoin: miter;
  }
  .ic.s {
    width: 18px;
    height: 18px;
  }
  .ic.fill {
    fill: currentColor;
  }

  
  .word,
  .t1,
  .t2,
  .t3,
  .label {
    font-family: var(--ef-font-narrow);
  }
  .word {
    font-size: 66px;
    line-height: 1;
    font-weight: 800;
    font-stretch: 78%;
    letter-spacing: -0.02em;
  }
  .tablet .word {
    font-size: 84px;
  }
  .desk .word {
    font-size: 104px;
  }
  .t1 {
    font-size: 29px;
    line-height: 1.08;
    font-weight: 750;
    font-stretch: 90%;
    letter-spacing: -0.01em;
    text-wrap: balance;
  }
  .tablet .t1 {
    font-size: 36px;
    line-height: 1.06;
  }
  .desk .t1 {
    font-size: 44px;
    line-height: 1.04;
    font-stretch: 88%;
    letter-spacing: -0.015em;
  }
  .t2 {
    font-size: 23px;
    line-height: 1.12;
    font-weight: 750;
    font-stretch: 88%;
    letter-spacing: -0.01em;
    text-wrap: balance;
  }
  .tablet .t2,
  .desk .t2 {
    font-size: 26px;
  }
  .t3 {
    font-size: 18px;
    line-height: 1.25;
    font-weight: 700;
    font-stretch: 88%;
    letter-spacing: -0.005em;
  }
  .desk .t3 {
    font-size: 19px;
  }
  .label {
    font-size: 12px;
    line-height: 1.35;
    font-weight: 700;
    font-stretch: 80%;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--ef-ink-2);
  }
  .desk .label {
    font-size: 13px;
  }
  .facts {
    font-size: 15px;
    line-height: 1.35;
    font-weight: 600;
  }
  .meta {
    font-size: 15px;
    line-height: 1.35;
    color: var(--ef-ink-2);
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .grow {
    flex: 1;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  
  .skel {
    background: var(--ef-ground-2);
    animation: wait 1.4s ease-in-out infinite alternate;
  }
  @keyframes wait {
    to {
      opacity: 0.55;
    }
  }

  
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-delay: 0s !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0s !important;
      transition-delay: 0s !important;
      scroll-behavior: auto !important;
    }
  }
`,$e=o`
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 50px;
    padding: 0 20px;
    border-radius: 10px;
    border: 2px solid transparent;
    font-size: 17px;
    line-height: 1.15;
    font-weight: 700;
    text-align: center;
    transition: background-color 0.15s, color 0.15s, border-color 0.15s, transform 0.1s;
  }
  .btn.primary {
    min-height: 56px;
    background: var(--ef-primary);
    color: var(--ef-on-primary);
    font-size: 18px;
  }
  .btn.primary:active:not([disabled]) {
    transform: translateY(1px);
  }
  .btn.secondary {
    border-color: var(--ef-ink);
    font-weight: 650;
  }
  .btn.quiet {
    min-height: 44px;
    padding: 0 12px;
    font-size: 16px;
    font-weight: 650;
    text-decoration: underline;
    text-decoration-thickness: 1.5px;
    text-underline-offset: 4px;
  }
  .btn.danger {
    color: var(--ef-danger);
  }
  .btn.block {
    display: flex;
    width: 100%;
  }
  .btn.small {
    min-height: 44px;
    padding: 0 14px;
    font-size: 15px;
  }
  .btn[disabled] {
    opacity: 0.4;
    cursor: default;
  }
  .icon-btn {
    width: 44px;
    height: 44px;
    flex: none;
    display: inline-grid;
    place-items: center;
    border-radius: 10px;
    transition: background-color 0.15s;
  }
  .icon-btn[disabled] {
    opacity: 0.4;
    cursor: default;
  }
  
  @media (hover: hover) {
    .btn.primary:hover:not([disabled]) {
      background: var(--ef-primary-2);
    }
    .btn.secondary:hover:not([disabled]) {
      background: color-mix(in srgb, var(--ef-ink) 9%, transparent);
    }
    .btn.quiet:hover:not([disabled]) {
      background: color-mix(in srgb, currentColor 10%, transparent);
    }
    .icon-btn:hover:not([disabled]) {
      background: color-mix(in srgb, currentColor 12%, transparent);
    }
  }

  
  .input {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    padding: 0 14px;
    border-radius: 10px;
    border: 2px solid var(--ef-ink);
    background: var(--ef-card);
    color: var(--ef-ink-2);
    cursor: text;
  }
  .input:focus-within {
    outline: 3px solid var(--ef-focus, var(--ef-ink));
    outline-offset: 2px;
  }
  .input input {
    flex: 1;
    min-width: 0;
    height: 48px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--ef-ink);
    font-size: 16px;
  }
  .input input::placeholder {
    color: var(--ef-ink-2);
    opacity: 1;
  }
  .input input:focus-visible {
    outline: none;
  }
  .input input::-webkit-search-cancel-button {
    display: none;
  }
  .input.bad {
    border-color: var(--ef-danger);
  }
  .input .icon-btn {
    margin-right: -10px;
    color: var(--ef-ink);
  }
  
  .error {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-top: 8px;
    font-size: 15px;
    line-height: 1.4;
    font-weight: 600;
    color: var(--ef-danger);
  }
  .error .ic {
    margin-top: 1px;
  }

  
  .box {
    width: 28px;
    height: 28px;
    flex: none;
    border-radius: 6px;
    border: 2px solid var(--ef-ink);
    display: grid;
    place-items: center;
    color: var(--ef-card);
    transition: background-color 0.12s;
  }
  .on > .box {
    background: var(--ef-ink);
  }
`,Se=o`
  .field {
    background: var(--ef-linen);
    color: var(--ef-on-linen);
    --ef-focus: var(--ef-on-linen);
  }
  .field-in,
  .body {
    max-width: var(--ef-max);
    margin: 0 auto;
    padding-left: var(--ef-gl);
    padding-right: var(--ef-gr);
  }
  .body {
    padding-bottom: calc(var(--ef-nav-h, 0px) + var(--ef-bar-h, 0px) + 48px);
  }
  .word-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    padding-top: 16px;
  }
  .top .word-row {
    padding-top: 8px;
  }
  .status {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: 44px;
    margin-bottom: -2px;
    font-size: 13px;
    line-height: 1.2;
    font-weight: 700;
    font-family: var(--ef-font-narrow);
    font-stretch: 85%;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ef-on-linen-2);
    white-space: nowrap;
  }
  .desk .status {
    margin-bottom: 8px;
    font-size: 14px;
  }
  @media (hover: hover) {
    a.status:hover {
      color: var(--ef-on-linen);
    }
  }

  
  .tabs {
    --tab-h: 44px;
    --tab-on-h: 56px;
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    align-items: end;
    gap: 5px;
    min-height: var(--tab-on-h);
  }
  .tablet .tabs {
    --tab-h: 48px;
    --tab-on-h: 60px;
    gap: 6px;
  }
  .desk .tabs {
    --tab-h: 50px;
    --tab-on-h: 64px;
    gap: 8px;
  }
  .tab {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 0;
    height: var(--tab-h);
    padding: 0 8px;
    border-radius: 9px 9px 0 0;
    background: var(--ef-tab);
    color: var(--ef-on-tab);
    font-family: var(--ef-font-narrow);
    font-size: 15px;
    line-height: 1.2;
    font-weight: 700;
    font-stretch: 85%;
    white-space: nowrap;
    transition: height 0.18s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.15s, color 0.15s;
  }
  .desk .tab {
    padding: 0 14px;
    border-radius: 10px 10px 0 0;
  }
  .tab.open {
    background: transparent;
    color: var(--ef-on-linen);
    border: 2px dashed color-mix(in srgb, var(--ef-on-linen) 60%, transparent);
    border-bottom: 0;
  }
  .tab.note {
    background: var(--ef-senf);
    color: var(--ef-on-senf);
  }
  .tab.done {
    background: var(--ef-tab-done);
    color: var(--ef-on-tab-done);
    text-decoration: line-through;
  }
  .tab.done.note {
    background: color-mix(in srgb, var(--ef-senf) 62%, transparent);
  }
  .tab.done.open {
    background: transparent;
    color: var(--ef-on-linen-2);
    border-color: color-mix(in srgb, var(--ef-on-linen) 36%, transparent);
  }
  .tab.on {
    height: var(--tab-on-h);
    background: var(--ef-red);
    color: var(--ef-on-red);
    font-size: 17px;
  }
  
  .tab.wait {
    background: color-mix(in srgb, var(--ef-on-linen) 22%, transparent);
  }
  @media (hover: hover) {
    .tab:not(.on):not(.wait):hover {
      height: calc(var(--tab-h) + 5px);
    }
  }

  
  .dtab {
    align-self: flex-start;
    display: flex;
    align-items: center;
    gap: 6px;
    height: 30px;
    padding: 0 12px;
    border-radius: 8px 8px 0 0;
    background: var(--day, var(--ef-linen));
    color: var(--on-day, var(--ef-on-linen));
    font-size: 15px;
    line-height: 1.2;
    font-weight: 500;
    white-space: nowrap;
  }
  .dtab b {
    font-family: var(--ef-font-narrow);
    font-weight: 700;
    font-stretch: 85%;
  }

  
  .panel {
    border-top: var(--ef-edge, 4px) solid var(--ef-red);
  }

  .card {
    background: var(--ef-card);
    border-top: var(--ef-edge, 4px) solid var(--ef-linen);
  }
  .card.red {
    border-top-color: var(--ef-red);
  }
  .card.senf {
    border-top-color: var(--ef-senf);
  }
  .card .skel {
    background: var(--ef-card-2);
  }
  
  .slot {
    border: 2px dashed var(--ef-ink-2);
    color: var(--ef-ink-2);
    transition: background-color 0.15s, color 0.15s, border-color 0.15s;
  }
  @media (hover: hover) {
    button.slot:hover {
      background: var(--ef-ground-2);
      color: var(--ef-ink);
      border-color: var(--ef-ink);
    }
  }

  
  .msg {
    display: grid;
    gap: 16px;
    justify-items: start;
    padding: 24px 16px 26px;
  }
  .tablet .msg,
  .desk .msg {
    padding: 36px 28px 38px;
  }
  .msg .hint {
    margin-top: -6px;
  }

  .sec-head {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 44px;
    margin: 40px 0 12px;
  }
  .desk .sec-head {
    margin: 56px 0 16px;
  }
  .sec-head .t2 {
    flex: 1;
  }

  
  .row {
    display: grid;
    gap: 12px;
  }
  .phone .row,
  .tablet .row {
    grid-auto-flow: column;
    grid-auto-columns: 72%;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-left: var(--ef-gl);
    margin: 0 calc(-1 * var(--ef-gr)) 0 calc(-1 * var(--ef-gl));
    padding: 0 var(--ef-gr) 8px var(--ef-gl);
    scrollbar-width: none;
  }
  .tablet .row {
    grid-auto-columns: 34%;
    gap: 16px;
  }
  .row::-webkit-scrollbar {
    display: none;
  }
  .row > * {
    scroll-snap-align: start;
  }
  .desk .row {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 20px;
  }

  
  .bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: var(--ef-nav-h, 0px);
    z-index: 15;
    display: flex;
    gap: 10px;
    padding: 12px var(--ef-gr) 12px var(--ef-gl);
    background: var(--ef-card);
    border-top: 1px solid var(--ef-rule);
  }
  .bar.safe {
    padding-bottom: calc(12px + var(--ef-safe-bottom));
  }
  .hint {
    color: var(--ef-ink-2);
    max-width: 46ch;
  }
`,Ae={de:{app_name:"EatFresh",nav_label:"Bereiche",nav_start:"Start",nav_week:"Woche",nav_recipes:"Rezepte",nav_shopping:"Einkauf",menu:"Menü",close:"Schließen",back:"Zurück",undo:"Rückgängig",retry:"Nochmal",cancel:"Abbrechen",save:"Speichern",saving:"Speichert …",loading:"Lädt …",today:"Heute",today_lc:"heute",tomorrow_lc:"morgen",cookbook:"Kochbuch",minutes:"{n} Min.",hours:"{h} Std.",hours_minutes:"{h} Std. {m} Min.",servings_one:"{n} Portion",servings_other:"{n} Portionen",servings_label:"Portionen",servings_less:"Eine Portion weniger",servings_more:"Eine Portion mehr",servings_unit:"Port.",err_store:"Rezepte und Wochenplan sind gerade nicht erreichbar.",err_auth:"EatFresh ist abgemeldet. Melde es in den Einstellungen von Home Assistant neu an.",err_source:"Die Rezeptseite antwortet gerade nicht.",err_blocked:"Die Rezeptseite lässt gerade keine Abrufe zu. Versuch es später noch einmal.",err_not_found:"Das gibt es nicht mehr.",err_offline:"Home Assistant ist gerade nicht erreichbar.",err_old_core:"Dafür muss Home Assistant einmal neu starten.",err_not_loaded:"EatFresh ist in Home Assistant noch nicht bereit.",err_unknown:"Das hat gerade nicht geklappt.",err_already_planned:"Das Gericht steht an dem Tag schon im Plan.",err_unscheduled_entry:"Dieses Gericht steht auch ohne Tag im Plan. Gib ihm dort erst einen Tag.",err_plan_entry_lost:"Der Eintrag ging dabei verloren. Plane das Gericht bitte neu ein.",start_word:"Heute",start_week:"Diese Woche",start_planned:"{n} von 7 geplant",start_failed:"Der Wochenplan ließ sich nicht laden.",day_is:"{day}: {what}",day_free:"{day}: frei. Gericht wählen",open_lc:"offen",today_none:"Heute ist noch nichts geplant.",pick_dish:"Gericht wählen",today_note:"Notiz für heute",pick_anyway:"Doch ein Gericht wählen",note_change:"Notiz ändern",cook_now:"Jetzt kochen",recipe_view:"Rezept ansehen",today_more_one:"Heute steht noch {n} weiteres Gericht im Plan.",today_more_other:"Heute stehen noch {n} weitere Gerichte im Plan.",list_open_one:"{n} Ding auf der Einkaufsliste",list_open_other:"{n} Dinge auf der Einkaufsliste",list_empty:"Die Einkaufsliste ist leer",list_plain:"Zur Einkaufsliste",list_missing_one:"Zutaten für {n} Gericht fehlen noch",list_missing_other:"Zutaten für {n} Gerichte fehlen noch",list_put:"Auf die Liste setzen",ideas_title:"Ideen fürs Abendessen",ideas_more:"Andere Ideen zeigen",ideas_empty:"Gerade gibt es keine Ideen. Schau später noch einmal vorbei.",ideas_failed:"Die Ideen ließen sich gerade nicht laden.",ideas_sites_down:"Neue Rezepte sind gerade nicht erreichbar. Du siehst nur Ideen aus deinem Kochbuch.",week_word:"Woche",week_choose:"Woche wählen",week_last:"Letzte",week_this:"Diese Woche",week_next:"Nächste",week_from:"ab {date}",week_count:"{n} von 7",week_days_planned:"{n} von 7 Tagen geplant",week_missing_one:"Zutaten für {n} Gericht fehlen noch auf der Einkaufsliste",week_missing_other:"Zutaten für {n} Gerichte fehlen noch auf der Einkaufsliste",week_listed:"Die Zutaten stehen auf der Einkaufsliste",week_before:"Woche davor",week_after:"Woche danach",week_failed:"Diese Woche ließ sich nicht laden.",to_list:"Zutaten auf die Einkaufsliste",dish_for:"Gericht für {day} wählen",note_for:"Notiz für {day}",note_word:"Notiz",note_edit:"Notiz ändern: {note}",entry_more:"Mehr zu {title}",loose_title:"Ohne Tag",loose_day:"Tag wählen",loose_day_for:"Tag für {title} wählen",loose_remove:"{title} aus dem Plan nehmen",loose_removed:"Aus dem Plan genommen",moved:"Verschoben auf {day}",move_failed:"Das Verschieben hat nicht geklappt.",move_lost:"Achtung: Der Eintrag ging beim Verschieben verloren. Er steht an keinem Tag mehr im Plan.",move_gone:"Das Gericht steht an dem Tag nicht mehr im Plan.",plan_again:"Neu einplanen",listed_one:"Zutaten für {n} Gericht stehen auf der Einkaufsliste",listed_other:"Zutaten für {n} Gerichte stehen auf der Einkaufsliste",listed_part_named:"Zutaten für {done} von {total} Gerichten stehen auf der Einkaufsliste. „{name}“ fehlt noch.",listed_part_one:"Zutaten für {done} von {total} Gerichten stehen auf der Einkaufsliste. {n} Gericht fehlt noch.",listed_part_other:"Zutaten für {done} von {total} Gerichten stehen auf der Einkaufsliste. {n} Gerichte fehlen noch.",listed_failed:"Die Zutaten ließen sich nicht auf die Einkaufsliste setzen.",recipe_gone:"Dieses Rezept gibt es nicht mehr.",recipe_failed:"Das Rezept ließ sich nicht laden.",to_start:"Zum Start",heart_on:"Im Kochbuch merken",heart_off:"Aus dem Kochbuch nehmen",heart_on_named:"{title} im Kochbuch merken",heart_off_named:"{title} aus dem Kochbuch nehmen",saved:"Im Kochbuch gemerkt",unsaved:"Aus dem Kochbuch genommen",save_failed:"Das Merken hat nicht geklappt.",unsave_failed:"Das Herausnehmen hat nicht geklappt.",planned_for:"Geplant für {day}",count_ingredients_one:"{n} Zutat",count_ingredients_other:"{n} Zutaten",count_steps_one:"{n} Schritt",count_steps_other:"{n} Schritte",from_cookbook:"Aus deinem Kochbuch",from_site:"Von {site}",to_source:"Zur Quelle: {site}",ingredients:"Zutaten",method:"Zubereitung",for_servings_one:"für {n} Portion",for_servings_other:"für {n} Portionen",in_recipe_one:"Im Rezept: {n} Portion",in_recipe_other:"Im Rezept: {n} Portionen",calculated:"gerechnet {n}",plan:"Einplanen",plan_named:"{title} einplanen",cook:"Kochen",listing:"Wird übertragen …",items_listed_one:"{n} Zutat steht auf der Einkaufsliste",items_listed_other:"{n} Zutaten stehen auf der Einkaufsliste",items_listed_none:"Es gab nichts Neues für die Einkaufsliste",kept_too:"Das Rezept ist jetzt im Kochbuch.",on_list_for:"Für {day} stehen die Zutaten schon auf der Einkaufsliste.",missing_one:"{n} Zutat fehlt in diesem Rezept. EatFresh hat sie sich gemerkt.",missing_other:"{n} Zutaten fehlen in diesem Rezept. EatFresh hat sie sich gemerkt.",missing_mark:"fehlt",missing_restore:"Wiederherstellen",missing_forget:"Vergessen",missing_ask:"Die gemerkten Zutaten vergessen? Das lässt sich nicht zurücknehmen.",missing_yes:"Ja, vergessen",missing_restored:"Die Zutaten stehen wieder im Rezept",missing_restored_part:"Nicht alle Zutaten ließen sich wiederherstellen.",missing_forgotten:"Die Zutaten sind vergessen",missing_restore_failed:"Das Wiederherstellen hat nicht geklappt.",missing_forget_failed:"Das Vergessen hat nicht geklappt.",servings_failed:"Die Mengen ließen sich nicht umrechnen.",cook_end:"Kochen beenden",cook_progress:"Fortschritt",cook_step:"Schritt {n} von {total}",cook_of:"von {total}",cook_ready:"Alles da?",cook_for_one:"Zutaten für {n} Portion",cook_for_other:"Zutaten für {n} Portionen",cook_go:"Los geht’s",cook_next:"Weiter",cook_done:"Fertig",cook_enjoy:"Guten Appetit!",cook_no_steps:"Zu diesem Rezept gibt es keine Schritte.",pick_sub:"Was gibt es?",search:"Suchen",search_label:"Gericht suchen",search_clear:"Suche leeren",pick_ideas:"Ideen",pick_in_cookbook:"Im Kochbuch",pick_web:"Neu im Netz",pick_web_none:"Dazu gibt es im Netz gerade nichts. Versuch es mit einer Zutat, zum Beispiel „Linsen“.",pick_web_failed:"Die Suche im Netz hat gerade nicht geklappt.",pick_site_down:"{site} antwortet gerade nicht.",pick_no_sites:"Für die Suche im Netz ist keine Rezeptseite eingeschaltet.",pick_cookbook_empty:"Dein Kochbuch ist noch leer. Suche oben nach einem Gericht.",pick_cookbook_failed:"Das Kochbuch ließ sich nicht laden.",pick_none:"Im Kochbuch passt nichts dazu.",pick_more:"Weitere zeigen",planned:"Für {day} eingeplant",planned_kept:"Für {day} eingeplant und gemerkt",plan_failed:"Das Einplanen hat nicht geklappt.",plan_title:"Einplanen",move_title:"Verschieben",next_week:"Nächste Woche",here_now:"steht hier",planned_lc:"schon geplant",free_lc:"frei",other_date:"Anderes Datum",date_label:"Datum",move_go:"Verschieben",date_invalid:"Bitte wähle ein gültiges Datum.",date_same:"An diesem Tag steht das Gericht schon. Wähle einen anderen Tag.",entry_move:"Auf anderen Tag verschieben",entry_note:"Notiz für diesen Tag",entry_more_dish:"Noch ein Gericht für diesen Tag",entry_remove:"Aus der Woche nehmen",removed:"Aus der Woche genommen",remove_failed:"Das Herausnehmen hat nicht geklappt.",entry_servings_failed:"Die Portionen ließen sich nicht ändern.",entry_servings_listed:"Die Einkaufsliste ändert sich dadurch nicht.",note_placeholder:"Zum Beispiel: Auswärts essen",note_count:"{n} von {max}",note_delete:"Notiz löschen",note_saved:"Notiz gespeichert",note_deleted:"Notiz gelöscht",note_failed:"Die Notiz wurde nicht gespeichert."},en:{app_name:"EatFresh",nav_label:"Sections",nav_start:"Home",nav_week:"Week",nav_recipes:"Recipes",nav_shopping:"Shopping",menu:"Menu",close:"Close",back:"Back",undo:"Undo",retry:"Try again",cancel:"Cancel",save:"Save",saving:"Saving …",loading:"Loading …",today:"Today",today_lc:"today",tomorrow_lc:"tomorrow",cookbook:"Cookbook",minutes:"{n} min",hours:"{h} h",hours_minutes:"{h} h {m} min",servings_one:"{n} serving",servings_other:"{n} servings",servings_label:"Servings",servings_less:"One serving less",servings_more:"One serving more",servings_unit:"serv.",err_store:"Recipes and week plan cannot be reached right now.",err_auth:"EatFresh is signed out. Sign it in again in the settings of Home Assistant.",err_source:"The recipe site does not answer right now.",err_blocked:"The recipe site allows no requests right now. Try again later.",err_not_found:"This no longer exists.",err_offline:"Home Assistant cannot be reached right now.",err_old_core:"Home Assistant has to restart once for this.",err_not_loaded:"EatFresh is not ready in Home Assistant yet.",err_unknown:"That did not work just now.",err_already_planned:"The dish is already planned for that day.",err_unscheduled_entry:"This dish is also in the plan without a day. Give it a day there first.",err_plan_entry_lost:"The entry got lost on the way. Please plan the dish again.",start_word:"Today",start_week:"This week",start_planned:"{n} of 7 planned",start_failed:"The week plan could not be loaded.",day_is:"{day}: {what}",day_free:"{day}: free. Choose a dish",open_lc:"open",today_none:"Nothing is planned for today yet.",pick_dish:"Choose a dish",today_note:"Note for today",pick_anyway:"Choose a dish after all",note_change:"Change note",cook_now:"Cook now",recipe_view:"View recipe",today_more_one:"{n} more dish is planned for today.",today_more_other:"{n} more dishes are planned for today.",list_open_one:"{n} thing on the shopping list",list_open_other:"{n} things on the shopping list",list_empty:"The shopping list is empty",list_plain:"To the shopping list",list_missing_one:"Ingredients for {n} dish are still missing",list_missing_other:"Ingredients for {n} dishes are still missing",list_put:"Put on the list",ideas_title:"Dinner ideas",ideas_more:"Show other ideas",ideas_empty:"There are no ideas right now. Look in again later.",ideas_failed:"The ideas could not be loaded just now.",ideas_sites_down:"New recipes cannot be reached right now. You only see ideas from your cookbook.",week_word:"Week",week_choose:"Choose a week",week_last:"Last",week_this:"This week",week_next:"Next",week_from:"from {date}",week_count:"{n} of 7",week_days_planned:"{n} of 7 days planned",week_missing_one:"Ingredients for {n} dish are still missing on the shopping list",week_missing_other:"Ingredients for {n} dishes are still missing on the shopping list",week_listed:"The ingredients are on the shopping list",week_before:"Week before",week_after:"Week after",week_failed:"This week could not be loaded.",to_list:"Ingredients to the shopping list",dish_for:"Choose a dish for {day}",note_for:"Note for {day}",note_word:"Note",note_edit:"Change note: {note}",entry_more:"More about {title}",loose_title:"No day",loose_day:"Choose a day",loose_day_for:"Choose a day for {title}",loose_remove:"Take {title} out of the plan",loose_removed:"Taken out of the plan",moved:"Moved to {day}",move_failed:"Moving did not work.",move_lost:"Careful: the entry got lost while moving. It is on no day of the plan any more.",move_gone:"The dish is no longer planned for that day.",plan_again:"Plan again",listed_one:"Ingredients for {n} dish are on the shopping list",listed_other:"Ingredients for {n} dishes are on the shopping list",listed_part_named:"Ingredients for {done} of {total} dishes are on the shopping list. “{name}” is still missing.",listed_part_one:"Ingredients for {done} of {total} dishes are on the shopping list. {n} dish is still missing.",listed_part_other:"Ingredients for {done} of {total} dishes are on the shopping list. {n} dishes are still missing.",listed_failed:"The ingredients could not be put on the shopping list.",recipe_gone:"This recipe no longer exists.",recipe_failed:"The recipe could not be loaded.",to_start:"To the start",heart_on:"Keep in the cookbook",heart_off:"Take out of the cookbook",heart_on_named:"Keep {title} in the cookbook",heart_off_named:"Take {title} out of the cookbook",saved:"Kept in the cookbook",unsaved:"Taken out of the cookbook",save_failed:"Keeping did not work.",unsave_failed:"Taking out did not work.",planned_for:"Planned for {day}",count_ingredients_one:"{n} ingredient",count_ingredients_other:"{n} ingredients",count_steps_one:"{n} step",count_steps_other:"{n} steps",from_cookbook:"From your cookbook",from_site:"From {site}",to_source:"To the source: {site}",ingredients:"Ingredients",method:"Method",for_servings_one:"for {n} serving",for_servings_other:"for {n} servings",in_recipe_one:"In the recipe: {n} serving",in_recipe_other:"In the recipe: {n} servings",calculated:"calculated {n}",plan:"Plan",plan_named:"Plan {title}",cook:"Cook",listing:"Sending …",items_listed_one:"{n} ingredient is on the shopping list",items_listed_other:"{n} ingredients are on the shopping list",items_listed_none:"There was nothing new for the shopping list",kept_too:"The recipe is in the cookbook now.",on_list_for:"For {day} the ingredients are on the shopping list already.",missing_one:"{n} ingredient is missing in this recipe. EatFresh remembered it.",missing_other:"{n} ingredients are missing in this recipe. EatFresh remembered them.",missing_mark:"missing",missing_restore:"Restore",missing_forget:"Forget",missing_ask:"Forget the remembered ingredients? This cannot be taken back.",missing_yes:"Yes, forget",missing_restored:"The ingredients are back in the recipe",missing_restored_part:"Not all ingredients could be restored.",missing_forgotten:"The ingredients are forgotten",missing_restore_failed:"Restoring did not work.",missing_forget_failed:"Forgetting did not work.",servings_failed:"The amounts could not be calculated.",cook_end:"Stop cooking",cook_progress:"Progress",cook_step:"Step {n} of {total}",cook_of:"of {total}",cook_ready:"Everything there?",cook_for_one:"Ingredients for {n} serving",cook_for_other:"Ingredients for {n} servings",cook_go:"Let’s go",cook_next:"Next",cook_done:"Done",cook_enjoy:"Enjoy your meal!",cook_no_steps:"This recipe has no steps.",pick_sub:"What is for dinner?",search:"Search",search_label:"Search for a dish",search_clear:"Clear search",pick_ideas:"Ideas",pick_in_cookbook:"In the cookbook",pick_web:"New on the web",pick_web_none:"The web has nothing for this right now. Try an ingredient, for example “lentils”.",pick_web_failed:"The search on the web did not work just now.",pick_site_down:"{site} does not answer right now.",pick_no_sites:"No recipe site is switched on for the search on the web.",pick_cookbook_empty:"Your cookbook is still empty. Search for a dish above.",pick_cookbook_failed:"The cookbook could not be loaded.",pick_none:"Nothing in the cookbook fits.",pick_more:"Show more",planned:"Planned for {day}",planned_kept:"Planned for {day} and kept",plan_failed:"Planning did not work.",plan_title:"Plan",move_title:"Move",next_week:"Next week",here_now:"is here",planned_lc:"already planned",free_lc:"free",other_date:"Another date",date_label:"Date",move_go:"Move",date_invalid:"Please choose a valid date.",date_same:"The dish is on that day already. Choose another day.",entry_move:"Move to another day",entry_note:"Note for this day",entry_more_dish:"One more dish for this day",entry_remove:"Take out of the week",removed:"Taken out of the week",remove_failed:"Taking out did not work.",entry_servings_failed:"The servings could not be changed.",entry_servings_listed:"This does not change the shopping list.",note_placeholder:"For example: eating out",note_count:"{n} of {max}",note_delete:"Delete note",note_saved:"Note saved",note_deleted:"Note deleted",note_failed:"The note was not saved."}};let ze="de",Ee="de",Ce=new Intl.PluralRules("de");const Me=()=>Ee;const Te=(e,t)=>t?e.replace(/\{(\w+)\}/g,(e,i)=>i in t?String(t[i]):e):e;function Re(e,t){return Te(Ae[ze][e],t)}function Pe(e,t,i){const n="one"===Ce.select(t)?"one":"other";return Te(Ae[ze][`${e}_${n}`],{n:t,...i})}let De=class extends de{constructor(){super(...arguments),this.heading="",this.sub="",this.wide=!1,this.edge="",this.onKey=e=>{"Escape"===e.key&&this.dlg.open&&(e.preventDefault(),this.dlg.close())}}static{this.styles=[_e,$e,o`
      dialog {
        position: fixed;
        inset: auto 0 0 0;
        z-index: 50;
        margin: 0;
        width: 100%;
        max-width: 100%;
        max-height: 90%;
        padding: 0;
        border: 0;
        border-top: 5px solid var(--ef-linen);
        background: var(--ef-card);
        color: var(--ef-ink);
        box-shadow: var(--ef-shadow-sheet);
        overflow: hidden;
      }
      :host([edge="senf"]) dialog {
        border-top-color: var(--ef-senf);
      }
      dialog[open] {
        display: flex;
        flex-direction: column;
        animation: up 0.24s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .scrim {
        position: fixed;
        inset: 0;
        z-index: 49;
        background: var(--ef-scrim);
        animation: fade 0.24s;
      }
      dialog:focus {
        outline: none;
      }
      :host([wide]) dialog {
        inset: 0;
        margin: auto;
        width: min(560px, calc(100% - 48px));
        max-height: min(760px, 86%);
        box-shadow: var(--ef-shadow-pop);
      }
      header {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        flex: none;
        padding: 12px 10px 8px 20px;
      }
      .titles {
        flex: 1;
        min-width: 0;
        padding-top: 8px;
      }
      h2 {
        font-family: var(--ef-font-narrow);
        font-size: 25px;
        line-height: 1.1;
        font-weight: 750;
        font-stretch: 88%;
        letter-spacing: -0.01em;
        text-wrap: balance;
        overflow-wrap: break-word;
      }
      .sub {
        margin-top: 4px;
        color: var(--ef-ink-2);
        font-size: 15px;
        line-height: 1.35;
      }
      .body {
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 8px 20px calc(22px + var(--ef-safe-bottom));
        scrollbar-color: var(--ef-ink-2) transparent;
      }
      @keyframes up {
        from {
          transform: translateY(40px);
          opacity: 0;
        }
      }
      @keyframes fade {
        from {
          opacity: 0;
        }
      }
    `]}firstUpdated(){this.dlg.show(),this.dlg.focus(),this.addEventListener("keydown",this.onKey),ke.lockScroll(!0)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("keydown",this.onKey),ke.lockScroll(!1)}closed(){ke.lockScroll(!1),this.dispatchEvent(new CustomEvent("closed"))}render(){return B`<div class="scrim" @click=${()=>this.dlg.close()}></div>
      <dialog aria-label=${this.heading} aria-modal="true" tabindex="-1" @close=${this.closed}>
        <header>
          <div class="titles">
            <h2>${this.heading}</h2>
            ${this.sub?B`<p class="sub">${this.sub}</p>`:K}
          </div>
          <button class="icon-btn" aria-label=${Re("close")} @click=${()=>this.dlg.close()}>${we("x")}</button>
        </header>
        <div class="body"><slot></slot></div>
      </dialog>`}};e([ue()],De.prototype,"heading",void 0),e([ue()],De.prototype,"sub",void 0),e([ue({type:Boolean,reflect:!0})],De.prototype,"wide",void 0),e([ue({reflect:!0})],De.prototype,"edge",void 0),e([me("dialog")],De.prototype,"dlg",void 0),De=e([ce("efa-sheet")],De);const Ne={kitchenowl_error:"err_store",kitchenowl_auth:"err_auth",source_error:"err_source",source_blocked:"err_blocked",not_found:"err_not_found",already_planned:"err_already_planned",unscheduled_entry:"err_unscheduled_entry",plan_entry_lost:"err_plan_entry_lost",not_loaded:"err_not_loaded",unknown_command:"err_old_core",offline:"err_offline"},Ue=new Set(["already_planned","unscheduled_entry","plan_entry_lost"]);function qe(e){const t=e??{},i=t.error&&"object"==typeof t.error?t.error:t;return i.translation_key&&Ue.has(i.translation_key)?{code:i.translation_key}:"number"==typeof i.code?{code:"offline"}:"string"==typeof i.code&&i.code?{code:i.code}:(e instanceof Error&&console.error(e),{code:"unknown"})}function Fe(e,t="err_unknown"){return Re(e&&Ne[e.code]||t)}const Le=e=>String(e).padStart(2,"0"),Oe=e=>`${e.getFullYear()}-${Le(e.getMonth()+1)}-${Le(e.getDate())}`,Ie=e=>{const[t,i,n]=e.split("-").map(Number);return new Date(t,(i??1)-1,n??1)},je=(e,t)=>{const i=Ie(e);return i.setDate(i.getDate()+t),Oe(i)},He=e=>je(e,-(Ie(e).getDay()+6)%7),Be=e=>Array.from({length:7},(t,i)=>je(e,i)),We=new Map,Ze=e=>{const t=`${Me()}|${JSON.stringify(e)}`;let i=We.get(t);return i||We.set(t,i=new Intl.DateTimeFormat(Me(),e)),i},Ke=e=>Ze({weekday:"long"}).format(Ie(e)),Ge=e=>Ze({weekday:"short"}).format(Ie(e)).replace(/\.$/,"").slice(0,2),Ve=e=>Ze({day:"numeric",month:"numeric"}).format(Ie(e)),Ye=e=>`${Ke(e)}, ${Ve(e)}`,Xe=(e,t)=>e===t?Re("today_lc"):e===je(t,1)?Re("tomorrow_lc"):Ke(e),Je=e=>`${Ve(e)}–${Ve(je(e,6))}`,Qe=e=>{if(null==e||!Number.isFinite(e)||e<=0)return"";const t=Math.round(e),i=Math.floor(t/60),n=t%60;return i?n?Re("hours_minutes",{h:i,m:n}):Re("hours",{h:i}):Re("minutes",{n})},et=e=>Pe("servings",e),tt=(e,t)=>null==e||!Number.isInteger(e)||e<1||e>99?null:e>=2&&e<=8?t:e,it=e=>e.toLocaleString(Me(),{maximumFractionDigits:3,useGrouping:!1}),nt={.25:"¼",.5:"½",.75:"¾"},st=e=>{const t=Math.floor(e),i=nt[String(Math.round(1e3*(e-t))/1e3)];return i?`${t>0?t:""}${i}`:it(e)},at={Zehe:"Zehen",Dose:"Dosen",Prise:"Prisen",Packung:"Packungen",Scheibe:"Scheiben",Stange:"Stangen",Flasche:"Flaschen",Glas:"Gläser"},ot=(e,t)=>"de"===ze&&t>1?at[e]??e:e,rt=e=>{const t=Number(e.trim());return Number.isFinite(t)?it(t):e},lt=e=>{const t=(e=>{const t=[];let i=0,n="";for(let s=0;s<e.length;s++){const a=e[s];"("===a?i+=1:")"===a&&i>0&&(i-=1);const o=/\d/.test(e[s-1]??"")&&/\d/.test(e[s+1]??"");","!==a||0!==i||o?n+=a:(t.push(n.trim()),n="")}return t.push(n.trim()),t.filter(Boolean)})(e.trim());if(!t.length)return{qty:"",note:""};const i=(e=>{const t=/^(\d+(?:[.,]\d+)?)[ \t]*(\p{L}[\p{L}.]*)?(.*)$/u.exec(e);if(!t||/^\d{1,3}\.\d{2}0$/.test(t[1]))return e;const i=Number(t[1].replace(",","."));return Number.isFinite(i)?`${st(i)}${t[2]?` ${ot(t[2],i)}`:""}${t[3]}`:e})(t[0]);return(/^[\d¼½¾]/.test(i)?i.length<=16:i.length<=8&&!i.startsWith("("))?{qty:i,note:t.slice(1).join(", ")}:{qty:"",note:t.join(", ")}},dt=e=>{const t=(t,i=0)=>({title:e.slice(0,t+i).trim().replace(/[,–-]$/,"").trim(),sub:e.slice(t+i).replace(/^[,\s]+/,"").trim()});let i=e.indexOf("! ");if(i>0)return t(i,1);if(i=e.search(/,? dazu /),i>0)return t(i);if(e.length>44)for(const n of[" mit "," with "," in "])if(i=e.indexOf(n),i>8)return t(i);return{title:e,sub:""}},ht=e=>{const t=dt(e).title,i=t.search(/,| (mit|in|auf|an|aus|vom|von|nach|à la|alla|with) /);return i>2?t.slice(0,i).trim():t},ct=e=>(e=>{if(!e)return!1;try{const t=new URL(e.trim());return"https:"===t.protocol||"http:"===t.protocol}catch{return!1}})(e)?new URL(e.trim()).hostname.replace(/^www\./,""):"",pt=e=>({kind:"own",id:e}),ft=e=>({kind:"hit",key:e}),ut=e=>"own"===e.kind?`o${e.id}`:`h${e.key}`,gt=(e,t)=>ut(e)===ut(t),mt={rezepte:"/eatfresh/search",einkauf:"/eatfresh/shopping",picnic:"/eatfresh/shopping"},bt=mt.rezepte,vt=mt.einkauf,yt=e=>"own"===e.kind?String(e.id):`treffer/${(e=>{let t="";for(const i of(new TextEncoder).encode(e))t+=String.fromCharCode(i);return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")})(e.key)}`,kt=e=>"rezept"===e.name?"own"===e.ref.kind?`rezept/${e.ref.id}`:yt(e.ref):"kochen"===e.name?`kochen/${yt(e.ref)}`:e.name,xt=e=>e&&/^[1-9]\d{0,14}$/.test(e)?pt(Number(e)):null,wt=e=>{const t=e?(e=>{try{const t=atob(e.replace(/-/g,"+").replace(/_/g,"/")),i=new TextDecoder("utf-8",{fatal:!0}).decode(Uint8Array.from(t,e=>e.charCodeAt(0)));return i||null}catch{return null}})(e):null;return t?ft(t):null},_t=e=>{const t=e.replace(/^\/+|\/+$/g,"").split("/");let i=null;switch(t[0]){case"":case"start":return 1===t.length?{name:"start"}:null;case"woche":return 1===t.length?{name:"woche"}:null;case"rezept":return i=2===t.length?xt(t[1]):null,i?{name:"rezept",ref:i}:null;case"treffer":return i=2===t.length?wt(t[1]):null,i?{name:"rezept",ref:i}:null;case"kochen":return i=2===t.length?xt(t[1]):3===t.length&&"treffer"===t[1]?wt(t[2]):null,i?{name:"kochen",ref:i}:null;default:return null}},$t=e=>{window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:e}}))};const St=new class{constructor(){this.route={name:"start"},this.epoch=0,this.restore=null,this.stack=["start"],this.scroll=new Map,this.listeners=new Set,this.listening=!1}enter(){if(!this.listening){this.listening=!0;const e=()=>this.sync();window.addEventListener("location-changed",e),window.addEventListener("popstate",e)}const e=this.read();this.route=(null===e?null:_t(e))??{name:"start"},this.stack=[kt(this.route)],this.scroll.clear(),this.restore=null,this.epoch+=1,setTimeout(()=>{const e=this.read();this.forward(e)||""!==e||this.name()},0);for(const e of this.listeners)e()}name(){history.replaceState(history.state,"",this.link({name:"start"})),$t(!0)}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}read(){const e=location.pathname,t=ke.prefix;return e===t||e===`${t}/`?"":e.startsWith(`${t}/`)?e.slice(t.length+1):null}forward(e){const t=null===e?"":e.replace(/\/+$/,""),i=Object.prototype.hasOwnProperty.call(mt,t)?mt[t]:void 0;return!!i&&(history.replaceState(history.state,"",i),$t(!0),!0)}link(e){return`${ke.prefix}/${kt(e)}`}sync(){const e=this.read();if(null===e||this.forward(e))return;if(""===e)return void this.name();const t=_t(e)??{name:"start"},i=kt(this.route),n=kt(t);if(n!==i){this.scroll.set(i,ke.scrollY()),this.stack[this.stack.length-2]===n?(this.stack.pop(),this.restore=this.scroll.get(n)??0):(this.stack.push(n),this.restore=null),this.route=t,this.epoch+=1;for(const e of this.listeners)e()}}go(e){kt(e)!==kt(this.route)&&(history.pushState(null,"",this.link(e)),$t(!1))}goPath(e){e!==location.pathname&&(history.pushState(null,"",e),$t(!1))}replace(e){const t=kt(e);if(t!==kt(this.route)){this.route=e,this.stack[this.stack.length-1]=t,history.replaceState(history.state,"",this.link(e)),$t(!0);for(const e of this.listeners)e()}}get previous(){return this.stack[this.stack.length-2]??null}back(e){this.stack.length>1?history.back():this.go(e)}},At=e=>St.link(e);function zt(e,t={}){const i=ke.hass;return i?i.callWS({type:e,...t}):Promise.reject({code:"offline"})}const Et=3e4,Ct=e=>({data:e,state:"idle",failure:null,at:0,seq:0}),Mt=e=>({ok:!0,value:e}),Tt=e=>({ok:!1,failure:qe(e)}),Rt=e=>e.trim().toLocaleLowerCase(),Pt=e=>`${e.id}@${e.date}`,Dt=e=>e.image?{small:e.image_small||e.image,large:e.image_large||e.image,color:e.color||null}:null,Nt=e=>({id:e.kitchenowl_id,name:e.name??"",photo:Dt(e),servings:e.servings??null,base:e.base??null,onList:!!e.on_list}),Ut=e=>({id:e.kitchenowl_id,name:e.name??"",photo:Dt(e),source:e.source??null,minutes:e.time??null,yields:e.yields??null,tags:e.tags??[],hidden:!!e.hidden,hay:Rt([e.name??"",...e.tags??[],...e.items??[]].join(" "))}),qt=(e,t)=>{const i=(e.name??"").trim(),n=(e.raw??"").trim(),s=!(null!=e.amount||!!e.unit)&&i&&n.length>i.length&&Rt(n).endsWith(Rt(i))?n.slice(0,n.length-i.length).trim():"";return{name:i||n,desc:s,amount:e.amount??null,unit:e.unit??null,note:e.note??null,roundedFrom:e.portion?.rounded_from??null,missing:t.has(Rt(i||n))}},Ft=e=>"collection"===e.kind?{ref:pt(e.recipe_id),title:e.title??"",photo:Dt(e),minutes:e.total_time??null,sourceId:"",url:"",servings:e.servings??null}:{ref:ft(e.key),title:e.title??"",photo:Dt(e),minutes:e.total_time??null,sourceId:e.source??"",url:e.url??"",servings:null};const Lt=new class{constructor(e){this.api=e,this.listeners=new Set,this.queue=Promise.resolve(),this.base={days:new Map,notes:new Map,unscheduled:[]},this.shown=null,this.weeks=new Map,this.ops=[],this.reads=0,this.looseApplied=0,this.marks=0,this.coreToday="",this.standard=3,this.nextTemp=-1,this.planServings=new Map,this.cookbook=Ct([]),this.cookIndex={of:[],byId:new Map},this.slots=new Map,this.ideasStock=Ct({list:[],fromSites:!0}),this.openStock=Ct(null),this.sourcesStock=Ct([]),this.hearts=new Map,this.taps=0,this.kept=new Map,this.ideasBusy=!1,this.readCookbook=async()=>(await this.api.cookbook()).map(Ut),this.readIdeas=async()=>{const e=await this.api.suggestions(6),t=(e.suggestions??[]).filter(e=>e&&("collection"===e.kind||"new"===e.kind)).map(Ft);return{list:t,fromSites:!1!==e.sources_ok}}}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}emit(){for(const e of this.listeners)e()}enqueue(e){const t=this.queue.then(e);return this.queue=t.catch(()=>{}),t}async fill(e,t){const i=++e.seq;"ready"!==e.state&&(e.state="loading",this.emit());try{const n=await t();if(i!==e.seq)return;e.data=n,e.state="ready",e.failure=null,e.at=Date.now()}catch(t){if(i!==e.seq)return;e.failure=qe(t),"ready"!==e.state&&(e.state="error")}this.emit()}need(e,t){"loading"!==e.state&&("ready"===e.state&&Date.now()-e.at<Et||this.fill(e,t))}visit(e,t=!1){if(ke.hass&&(this.needPlan(),"start"!==e.name&&"woche"!==e.name||this.needCookbook(),"start"===e.name&&(this.need(this.openStock,()=>this.api.listOpen()),this.needIdeas(t),this.needSources()),"rezept"===e.name||"kochen"===e.name)){const t=this.slots.get(ut(this.resolve(e.ref)));t?.recipe&&"ready"===t.state&&Date.now()-t.at>=Et&&this.loadRecipe(t,t.want??(t.recipe.scalable?t.recipe.servings:null))}}retry(){"error"===this.planState&&this.loadMain(),"error"===this.cookbook.state&&this.needCookbook(),"error"===this.openStock.state&&this.fill(this.openStock,()=>this.api.listOpen())}get today(){return this.coreToday||((e,t)=>{if(t)try{return new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit"}).format(e)}catch{}return Oe(e)})(new Date,ke.zone)}get thisMonday(){return He(this.today)}get defaultServings(){return this.standard}meta(e){let t=this.weeks.get(e);return t||this.weeks.set(e,t={has:!1,at:0,applied:0,pending:0,failure:null}),t}weekState(e){const t=this.weeks.get(e);return t?t.has?"ready":t.pending>0?"loading":t.failure?"error":"idle":"idle"}weekFailure(e){return this.weeks.get(e)?.failure??null}get planState(){return this.weekState(this.thisMonday)}boardState(e=this.thisMonday){const t=this.weekState(e);return"ready"!==t?t:"idle"===this.cookbook.state||"loading"===this.cookbook.state?"loading":"ready"}get planFailure(){return this.weekFailure(this.thisMonday)}get plan(){if(!this.shown){const e={days:new Map([...this.base.days].map(([e,t])=>[e,t.map(e=>({...e}))])),notes:new Map(this.base.notes),unscheduled:this.base.unscheduled.map(e=>({...e}))};for(const t of this.ops)t.apply(e);this.shown=e}return this.shown}planChanged(){this.shown=null,this.emit()}day(e){return{date:e,entries:this.plan.days.get(e)??[],note:this.plan.notes.get(e)??""}}week(e){return Be(e).map(e=>this.day(e))}entry(e){return this.plan.days.get(e.date)?.find(t=>t.id===e.id)}get unscheduled(){return this.plan.unscheduled}plannedDays(e){return this.week(e).filter(e=>e.entries.length||e.note).length}pending(e){const t=this.today;return this.week(e).filter(e=>e.date>=t).flatMap(e=>e.entries.filter(e=>!e.onList&&e.id>0).map(t=>({id:t.id,date:e.date})))}plannedOn(e){const t=this.today;return[...this.plan.days].filter(([i,n])=>i>=t&&n.some(t=>t.id===e)).map(([e])=>e).sort()}plannedServings(e){const t=this.resolve(e);if("own"!==t.kind)return null;const i=this.plannedOn(t.id)[0];return i?this.entry({id:t.id,date:i})?.servings??null:null}upcoming(e){const t=this.today;return[...this.plan.days].filter(([e])=>e>t).sort(([e],[t])=>e.localeCompare(t)).flatMap(([e,t])=>t.map(t=>({...t,date:e}))).slice(0,e)}needPlan(){const e=this.weeks.get(this.thisMonday);e?.pending||e?.has&&Date.now()-e.at<Et||this.loadMain()}needWeek(e){const t=this.meta(e);t.pending||t.has&&Date.now()-t.at<Et||this.loadWeeks(e,1)}retryWeek(e){this.loadWeeks(e,1)}async loadMain(){const e=je(this.thisMonday,-7);await this.loadWeeks(e,4);const t=je(this.thisMonday,-7);t!==e&&await this.loadWeeks(t,4)}async loadWeeks(e,t){const i=++this.reads,n=this.marks,s=Array.from({length:t},(t,i)=>je(e,7*i));for(const e of s)this.meta(e).pending+=1;this.emit();try{const a=await this.api.planRange(e,t);for(const e of s)this.meta(e).pending-=1;this.applyRange(a,i,n)}catch(e){const t=qe(e);for(const e of s){const n=this.meta(e);n.pending-=1,i>n.applied&&(n.failure=t)}this.emit()}}applyRange(e,t,i){const n=new Set;for(const i of e.weeks??[]){const s=this.meta(i.week_start);if(!(t<s.applied)){for(const t of i.days??[]){this.base.days.set(t.date,(t.entries??[]).map(Nt));const i=e.notes?.[t.date];i?this.base.notes.set(t.date,i):this.base.notes.delete(t.date)}s.has=!0,s.at=Date.now(),s.applied=t,s.failure=null,n.add(i.week_start)}}const s=t>=this.looseApplied;s&&(this.looseApplied=t,e.today&&(this.coreToday=e.today),e.default_servings&&(this.standard=e.default_servings),this.base.unscheduled=(e.unscheduled??[]).map(Nt)),this.ops=this.ops.filter(e=>{if(null===e.doneAt||e.doneAt>i)return!0;for(const t of n)e.wait.delete(t);return s&&(e.loose=!1),e.wait.size>0||e.loose}),this.planChanged()}addOp(e,t,i=!1){const n=[...new Set(t.filter(e=>!!e).map(He))],s={apply:e,mondays:n,wait:new Set(n),loose:i||t.includes(null),doneAt:null};return this.ops.push(s),this.planChanged(),s}settle(e){e.doneAt=++this.marks;for(const t of e.mondays.length?e.mondays:[this.thisMonday])this.loadWeeks(t,1)}undoOp(e){this.ops=this.ops.filter(t=>t!==e),this.planChanged();for(const t of e.mondays.length?e.mondays:[this.thisMonday])this.loadWeeks(t,1)}planAdd(e,t,i){const n=this.resolve(e.ref),s="own"===n.kind?this.cooks.get(n.id):void 0,a={id:"own"===n.kind?n.id:this.nextTemp--,name:e.title,photo:e.photo??s?.photo??null,servings:i??tt(s?.yields,this.standard),base:s?.yields??null,onList:!1},o=this.addOp(e=>{const i=e.days.get(t);i&&!i.some(e=>e.id===a.id)&&i.push({...a}),e.unscheduled=e.unscheduled.filter(e=>e.id!==a.id)},[t],!0);return this.enqueue(async()=>{try{let e=!1;if("hit"===n.kind){const t=await this.keep(n);a.id=t.id,e=t.created,this.planChanged()}return await this.api.planAdd(a.id,t,i),this.settle(o),Mt({id:a.id,created:e})}catch(e){return this.undoOp(o),Tt(e)}})}planRemove(e){const t=this.addOp(t=>{const i=t.days.get(e.date);i&&t.days.set(e.date,i.filter(t=>t.id!==e.id))},[e.date]);return this.enqueue(async()=>{try{return await this.api.planRemove(e.id,e.date),this.settle(t),Mt(void 0)}catch(e){return this.undoOp(t),Tt(e)}})}holdRemove(e,t){const i=this.addOp(i=>{if(null===t)i.unscheduled=i.unscheduled.filter(t=>t.id!==e);else{const n=i.days.get(t);n&&i.days.set(t,n.filter(t=>t.id!==e))}},[t]);let n=!1;const s=()=>{n||(n=!0,this.ops=this.ops.filter(e=>e!==i),this.planChanged())};return{cancel:s,commit:()=>n?Promise.resolve(Mt(void 0)):null!==t&&this.entry({id:e,date:t})?(s(),Promise.resolve(Mt(void 0))):(n=!0,this.enqueue(async()=>{try{return await this.api.planRemove(e,t),this.settle(i),Mt(void 0)}catch(e){return this.undoOp(i),Tt(e)}}))}}planMove(e,t,i){const n=this.entry({id:e,date:t}),s=this.addOp(s=>{const a=s.days.get(t),o=a?.find(t=>t.id===e)??n;a&&s.days.set(t,a.filter(t=>t.id!==e));const r=s.days.get(i);r&&o&&!r.some(t=>t.id===e)&&r.push({...o})},[t,i]);return this.enqueue(async()=>{try{return await this.api.planMove(e,t,i),this.settle(s),Mt(void 0)}catch(e){return this.undoOp(s),Tt(e)}})}setPlanServings(e,t,i){const n=Pt(e);let s=this.planServings.get(n);if(s)s.box.n=t,s.done=i,this.planChanged();else{const a={n:t},o=this.addOp(t=>{const i=t.days.get(e.date)?.find(t=>t.id===e.id);i&&(i.servings=a.n)},[e.date]);s={key:e,box:a,op:o,timer:0,done:i},this.planServings.set(n,s)}window.clearTimeout(s.timer),s.timer=window.setTimeout(()=>this.sendPlanServings(n),400)}sendPlanServings(e){const t=this.planServings.get(e);if(!t)return;window.clearTimeout(t.timer),this.planServings.delete(e);const{key:i,box:n,op:s,done:a}=t,o=n.n;this.enqueue(async()=>{try{await this.api.planServings(i.id,i.date,o),this.settle(s),a(null)}catch(e){this.undoOp(s),a(qe(e))}})}flushPlanServings(){for(const e of[...this.planServings.keys()])this.sendPlanServings(e)}planNote(e,t){return this.enqueue(async()=>{try{await this.api.planNote(e,t);const i=this.addOp(i=>{t?i.notes.set(e,t):i.notes.delete(e)},[e]);return this.settle(i),Mt(void 0)}catch(e){return Tt(e)}})}planToList(e){const t=new Set(e.map(Pt)),i=this.addOp(e=>{for(const[i,n]of e.days)for(const e of n)t.has(Pt({id:e.id,date:i}))&&(e.onList=!0)},e.map(e=>e.date));return this.enqueue(async()=>{const n=[];for(let t=0;t<e.length;t+=42){const s=e.slice(t,t+42);try{const e=await this.api.planToList(s.map(e=>({kitchenowl_id:e.id,date:e.date})));for(const t of e.results??[])"failed"===t.status&&n.push({id:t.kitchenowl_id,date:t.date,failure:{code:t.error??"unknown"}})}catch(s){if(0===t)return this.undoOp(i),Tt(s);const a=qe(s);for(const i of e.slice(t))n.push({...i,failure:a});break}}for(const e of n)t.delete(Pt(e));return this.settle(i),this.planChanged(),this.fill(this.openStock,()=>this.api.listOpen()),Mt({done:e.filter(e=>t.has(Pt(e))),failed:n})})}get cooks(){return this.cookIndex.of!==this.cookbook.data&&(this.cookIndex={of:this.cookbook.data,byId:new Map(this.cookbook.data.map(e=>[e.id,e]))}),this.cookIndex.byId}needCookbook(){this.need(this.cookbook,this.readCookbook)}wantCookbook(){"error"===this.cookbook.state?this.reloadCookbook():this.needCookbook()}reloadCookbook(){return this.fill(this.cookbook,this.readCookbook)}get cookbookState(){return this.cookbook.state}get cookbookFailure(){return this.cookbook.failure}get saved(){return this.cookbook.data.filter(e=>!e.hidden)}cook(e){return this.cooks.get(e)}find(e){const t=Rt(e).split(/\s+/).filter(Boolean);return this.saved.filter(e=>t.every(t=>e.hay.includes(t)))}resolve(e){if("own"===e.kind)return e;const t=this.kept.get(e.key);return void 0===t?e:pt(t)}isSaved(e){const t=this.hearts.get(ut(e));if(void 0!==t)return t.saved;const i=this.resolve(e),n=this.hearts.get(ut(i));if(void 0!==n)return n.saved;if("hit"===i.kind)return this.slots.get(ut(i))?.recipe?.saved??!1;const s=this.cooks.get(i.id);return s?!s.hidden:this.slots.get(ut(i))?.recipe?.saved??!0}async keep(e){const t=await this.api.favorite(e.key);return this.adopt(e,t.kitchenowl_id),{id:t.kitchenowl_id,created:!!t.created}}adopt(e,t){this.kept.set(e.key,t);const i=pt(t),n=this.slots.get(ut(e));n?.recipe&&!this.slots.has(ut(i))&&this.slots.set(ut(i),{...n,ref:i,at:0,seq:0,want:null,asked:null,timer:0,recipe:{...n.recipe,ref:i,id:t,saved:!0}});const s=this.ideasStock.data;this.ideasStock.data={...s,list:s.list.map(t=>gt(t.ref,e)?{...t,ref:i}:t)},this.reloadCookbook(),this.emit()}setSaved(e,t){const i=ut(this.resolve(e)),n=++this.taps;this.hearts.set(i,{saved:t,tap:n}),this.emit();const s=()=>{this.hearts.get(i)?.tap===n&&this.hearts.delete(i)};return this.enqueue(async()=>{try{const i=this.resolve(e);let n=i;if("hit"===i.kind?t&&(n=pt((await this.keep(i)).id)):t?await this.api.unhide(i.id):await this.api.hide(i.id),s(),"own"===n.kind){const e=this.cooks.get(n.id);e&&(e.hidden=!t);const i=this.slots.get(ut(n));i?.recipe&&(i.recipe={...i.recipe,saved:t}),this.reloadCookbook()}return this.emit(),Mt({ref:n})}catch(e){return s(),this.emit(),Tt(e)}})}slot(e){const t=ut(e);let i=this.slots.get(t);if(i)this.slots.delete(t);else{i={ref:e,state:"idle",failure:null,at:0,seq:0,recipe:null,want:null,asked:null,timer:0};for(const e of[...this.slots.keys()].slice(0,Math.max(0,this.slots.size-12+1)))this.slots.delete(e)}return this.slots.set(t,i),i}recipe(e){const t=this.slots.get(ut(this.resolve(e)));if(!t)return{state:"idle",failure:null,recipe:null,servings:null,busy:!1};const i=t.want??t.recipe?.servings??null;return{state:t.recipe?"ready":t.state,failure:t.failure,recipe:t.recipe,servings:i,busy:null!==t.want}}wantRecipe(e,t=null,i=!1){const n=this.resolve(e),s=this.slot(n);if("loading"===s.state)return void(i||null===t||t===s.asked||this.loadRecipe(s,t));const a=s.recipe;if(a&&"error"!==s.state){const e=i||!a.scalable?null:t??a.start,n=null===e||null!==s.want||a.servings===e;if(n&&Date.now()-s.at<Et)return;return void this.loadRecipe(s,n?s.want??(a.scalable?a.servings:null):e)}this.loadRecipe(s,t)}async loadRecipe(e,t){const i=++e.seq,n=e.ref;e.recipe||(e.state="loading",e.failure=null,e.asked=t,this.emit());try{const s="own"===n.kind?(e=>{const t=e.recipe,i=e.portions,n=Array.isArray(e.missing)?e.missing:[],s=new Set(n.map(Rt)),a=!!i?.scalable;return{ref:pt(e.kitchenowl_id),id:e.kitchenowl_id,title:t.title??"",photo:Dt(t),url:t.url??"",sourceId:"",minutes:t.total_time??null,ingredients:(t.ingredients??[]).map(e=>qt(e,s)),steps:t.steps??[],tags:e.tags??t.tags??[],saved:!e.hidden,missing:n,servings:a?i?.servings??i?.start??null:t.servings??i?.base??null,base:i?.base??t.servings??null,start:i?.start??null,scalable:a}})(await this.api.ownRecipe(n.id,t??void 0)):((e,t)=>{const i=t.recipe;return{ref:e,id:t.kitchenowl_id??null,title:i.title??"",photo:Dt(i),url:i.url??"",sourceId:i.source??"",minutes:i.total_time??null,ingredients:(i.ingredients??[]).map(e=>qt(e,new Set)),steps:i.steps??[],tags:i.tags??[],saved:!!t.favorite,missing:[],servings:i.servings??null,base:i.servings??null,start:i.servings??null,scalable:!1}})(n,await this.api.hitRecipe(n.key));return i!==e.seq||(e.recipe=s,e.state="ready",e.failure=null,e.at=Date.now(),e.want=null,"hit"===n.kind&&s.saved&&null!==s.id&&this.adopt(n,s.id),this.emit()),Mt(void 0)}catch(t){return i!==e.seq?Mt(void 0):(e.failure=qe(t),e.recipe||(e.state="error"),e.want=null,this.emit(),{ok:!1,failure:e.failure})}}setRecipeServings(e,t,i){const n=this.slots.get(ut(this.resolve(e)));n?.recipe?.scalable&&(n.want=t,n.seq+=1,window.clearTimeout(n.timer),n.timer=window.setTimeout(()=>{this.loadRecipe(n,t).then(e=>{e.ok||i(e.failure)})},250),this.emit())}recipeToList(e,t){const i=this.resolve(e);return this.enqueue(async()=>{try{const e="hit"===i.kind,n="hit"===i.kind?(await this.keep(i)).id:i.id,s=await this.api.recipeToList(n,t);return this.fill(this.openStock,()=>this.api.listOpen()),Mt({added:s,kept:e})}catch(e){return Tt(e)}})}restoreMissing(e){return this.missing(e,()=>this.api.restore(e))}forgetMissing(e){return this.missing(e,()=>this.api.forget(e))}missing(e,t){return this.enqueue(async()=>{try{const i=await t(),n=this.slots.get(ut(pt(e)));return n&&await this.loadRecipe(n,n.want??(n.recipe?.scalable?n.recipe.servings:null)),Mt({left:Array.isArray(i?.missing)?i.missing.length:0})}catch(e){return Tt(e)}})}needIdeas(e=!1){const t=this.ideasStock;"loading"!==t.state&&("ready"!==t.state||e&&Date.now()-t.at>=Et)&&this.fill(t,this.readIdeas)}async otherIdeas(){this.ideasBusy||(this.ideasBusy=!0,this.emit(),await this.fill(this.ideasStock,this.readIdeas),this.ideasBusy=!1,this.emit())}get ideas(){return this.ideasStock.data.list}get ideasFromSites(){return this.ideasStock.data.fromSites}get ideasState(){return this.ideasStock.state}get listOpen(){return this.openStock.data}needSources(){this.need(this.sourcesStock,()=>this.api.sources())}sourceName(e){return this.sourcesStock.data.find(t=>t.id===e)?.name??""}get canSearch(){return"ready"!==this.sourcesStock.state||this.sourcesStock.data.some(e=>e.enabled&&e.searchable)}}(new class{planRange(e,t){return zt("eatfresh/planner/range",{...e?{start:e}:{},weeks:t})}async planAdd(e,t,i){await zt("eatfresh/planner/add",{kitchenowl_id:e,date:t,...null!=i?{servings:i}:{}})}async planRemove(e,t){await zt("eatfresh/planner/remove",{kitchenowl_id:e,...t?{date:t}:{}})}async planMove(e,t,i){await zt("eatfresh/planner/move",{kitchenowl_id:e,from_date:t,to_date:i})}async planServings(e,t,i){await zt("eatfresh/planner/set_servings",{kitchenowl_id:e,date:t,servings:i})}async planNote(e,t){await zt("eatfresh/planner/note",{date:e,text:t})}planToList(e){return zt("eatfresh/planner/shopping_list",{entries:e})}async cookbook(){return(await zt("eatfresh/collection",{include_hidden:!0})).recipes??[]}ownRecipe(e,t){return zt("eatfresh/collection/recipe",{kitchenowl_id:e,...null!=t?{servings:t}:{}})}hitRecipe(e){return zt("eatfresh/recipe",{key:e})}favorite(e){return zt("eatfresh/favorite",{key:e})}async hide(e){await zt("eatfresh/collection/hide",{kitchenowl_id:e})}async unhide(e){await zt("eatfresh/collection/unhide",{kitchenowl_id:e})}restore(e){return zt("eatfresh/collection/restore",{kitchenowl_id:e})}forget(e){return zt("eatfresh/collection/forget",{kitchenowl_id:e})}async recipeToList(e,t){return(await zt("eatfresh/shopping_list/add",{kitchenowl_ids:[e],...null!=t?{servings:t}:{}})).added??0}search(e){return zt("eatfresh/search",{query:e})}suggestions(e){return zt("eatfresh/suggestions",{count:e})}async sources(){return(await zt("eatfresh/sources")).sources??[]}async listOpen(){return(await zt("eatfresh/shopping/summary")).open??0}});class Ot{constructor(e,...t){this.host=e,this.off=[],this.sources=t,e.addController(this)}hostConnected(){this.off=this.sources.map(e=>e.subscribe(()=>this.host.requestUpdate()))}hostDisconnected(){for(const e of this.off)e();this.off=[]}}const It=new class{constructor(){this.layout="phone",this.navTop=!1,this.menu=!1,this.sheet=null,this.toast=null,this.checked=new Map,this.listeners=new Set,this.timer=0,this.seq=0}followWidth(e){const t=e=>{if(e<=0)return;const t=e>=1100?"desk":e>=700?"tablet":"phone",i=e>=900;t===this.layout&&i===this.navTop||(this.layout=t,this.navTop=i,this.emit())};t(e.getBoundingClientRect().width),this.observer?.disconnect(),this.observer=new ResizeObserver(e=>t(e[e.length-1].contentRect.width)),this.observer.observe(e)}setMenu(e){e!==this.menu&&(this.menu=e,this.emit())}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}emit(){for(const e of this.listeners)e()}openSheet(e){this.sheet=e,this.emit()}closeSheet(){this.sheet&&(this.sheet=null,this.emit())}show(e,t){const i=this.toast;window.clearTimeout(this.timer),this.toast={id:++this.seq,...e},this.timer=window.setTimeout(()=>this.hush(),t),this.emit(),i?.gone?.()}say(e,t,i){this.show({text:e,alert:!1,action:t,gone:i},t?6e3:3200)}fail(e,t){this.show({text:e,alert:!0,action:t},6e3)}hush(){window.clearTimeout(this.timer);const e=this.toast;e&&(this.toast=null,this.emit(),e.gone?.())}async act(){const e=this.toast;e?.action&&(window.clearTimeout(this.timer),this.toast=null,this.emit(),await e.action.run())}isChecked(e,t){return this.checked.get(e)?.has(t)??!1}toggleChecked(e,t){let i=this.checked.get(e);i||this.checked.set(e,i=new Set),i.has(t)?i.delete(t):i.add(t),this.emit()}moveChecked(e,t){const i=this.checked.get(e);i&&(this.checked.delete(e),this.checked.set(t,i))}},jt=e=>({label:Re("undo"),run:e}),Ht=e=>({label:Re("retry"),run:e}),Bt=(e,t)=>Fe(t,e),Wt=e=>{const t=Lt.today;return e===t||e===je(t,1)?Xe(e,t):e>t&&e<=je(t,6)?Ke(e):Ye(e)};function Zt(e,t,i=null){const n=!(e.saved??Lt.isSaved(e.ref)),s=Lt.planAdd(e,t,i);It.say(Re(n?"planned_kept":"planned",{day:Wt(t)}),jt(async()=>{const e=await s;if(!e.ok)return;const i=await Lt.planRemove({id:e.value.id,date:t});if(!i.ok)return void It.fail(Bt("remove_failed",i.failure));if(!n||!e.value.created)return;const a=await Lt.setSaved(pt(e.value.id),!1);a.ok||It.fail(Bt("unsave_failed",a.failure))})),s.then(n=>{n.ok||It.fail(Bt("plan_failed",n.failure),Ht(()=>Zt(e,t,i)))})}function Kt(e,t,i,n=!1){if(t===i)return;if(Lt.entry({id:e.id,date:i}))return void It.fail(Re("err_already_planned"));const s=Lt.planMove(e.id,t,i);It.say(Re("moved",{day:Ye(i)}),n?void 0:jt(()=>Kt(e,i,t,!0))),s.then(t=>{if(!t.ok)if("plan_entry_lost"===t.failure.code){const t={ref:pt(e.id),title:e.name,photo:e.photo,servings:e.servings};It.fail(Re("move_lost"),{label:Re("plan_again"),run:()=>It.openSheet({kind:"plan",dish:t})})}else It.fail("not_found"===t.failure.code?Re("move_gone"):Bt("move_failed",t.failure))})}function Gt(e){return e.length?Lt.planToList(e).then(t=>{if(!t.ok)return void It.fail(Bt("listed_failed",t.failure),Ht(()=>Gt(e)));const{done:i,failed:n}=t.value;if(!n.length)return void It.say(Pe("listed",i.length));const s=Ht(()=>Gt(n.map(({id:e,date:t})=>({id:e,date:t}))));if(!i.length)return void It.fail(Bt("listed_failed",n[0].failure),s);const a=1===n.length?Lt.entry(n[0])?.name:void 0,o={done:i.length,total:e.length};It.fail(a?Re("listed_part_named",{...o,name:ht(a)}):Pe("listed_part",n.length,o),s)}):Promise.resolve()}function Vt(e){const t=Lt.isSaved(e),i=Lt.setSaved(e,!t);It.say(Re(t?"unsaved":"saved"),jt(async()=>{const e=await i;if(!e.ok)return;const n=await Lt.setSaved(e.value.ref,t);n.ok||It.fail(Bt(t?"save_failed":"unsave_failed",n.failure))})),i.then(e=>{e.ok||It.fail(Bt(t?"unsave_failed":"save_failed",e.failure))})}async function Yt(e,t){const i=await Lt.recipeToList(e,t);if(!i.ok)return void It.fail(Bt("listed_failed",i.failure),Ht(()=>Yt(e,t)));const{added:n,kept:s}=i.value,a=n>0?Pe("items_listed",n):Re("items_listed_none");It.say(s?`${a}. ${Re("kept_too")}`:a)}let Xt=class extends de{constructor(){super(...arguments),this.value=3,this.min=1,this.max=99,this.label="",this.unit=""}static{this.styles=[_e,o`
      :host {
        display: inline-block;
      }
      .stepper {
        display: inline-flex;
        align-items: center;
        border: 2px solid var(--ef-ink);
        border-radius: 10px;
      }
      button {
        width: 44px;
        height: 44px;
        display: grid;
        place-items: center;
        border-radius: 8px;
        transition: background-color 0.15s;
      }
      @media (hover: hover) {
        button:hover:not([disabled]) {
          background: color-mix(in srgb, var(--ef-ink) 9%, transparent);
        }
      }
      button[disabled] {
        opacity: 0.3;
        cursor: default;
      }
      output {
        min-width: 34px;
        padding: 0 4px;
        text-align: center;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
    `]}set(e){const t=Math.min(this.max,Math.max(this.min,e));t!==this.value&&(this.value=t,this.dispatchEvent(new CustomEvent("change",{detail:t})))}render(){return B`<div class="stepper" role="group" aria-label=${this.label||Re("servings_label")}>
      <button aria-label=${Re("servings_less")} ?disabled=${this.value<=this.min} @click=${()=>this.set(this.value-1)}>${we("minus")}</button>
      <output aria-live="polite">${this.value}${this.unit?B` ${this.unit}`:K}</output>
      <button aria-label=${Re("servings_more")} ?disabled=${this.value>=this.max} @click=${()=>this.set(this.value+1)}>${we("plus")}</button>
    </div>`}};e([ue({type:Number})],Xt.prototype,"value",void 0),e([ue({type:Number})],Xt.prototype,"min",void 0),e([ue({type:Number})],Xt.prototype,"max",void 0),e([ue()],Xt.prototype,"label",void 0),e([ue()],Xt.prototype,"unit",void 0),Xt=e([ce("efa-stepper")],Xt);let Jt=class extends de{constructor(){super(),this.options=[],this.value="",this.label="",this.fit=!1,this.panel=null,new Ot(this,It)}updated(){for(const e of this.renderRoot.querySelectorAll("[role=tab]")){if(!("ariaControlsElements"in e))return;e.ariaControlsElements="true"===e.getAttribute("aria-selected")&&this.panel?[this.panel]:null}}static{this.styles=[_e,Se,o`
      [role="tablist"] {
        display: contents;
      }
      .tab {
        cursor: pointer;
      }
      .sub {
        font-size: 13px;
        font-weight: 550;
        font-stretch: 100%;
      }
      .tab.on .sub {
        font-size: 14px;
      }
      
      .phone .two {
        --tab-h: 52px;
        --tab-on-h: 62px;
      }
      .phone .two .tab {
        flex-direction: column;
        gap: 1px;
      }
      .phone.fit .tabs {
        display: flex;
        align-items: flex-end;
      }
      .phone.fit .tab {
        flex: 1 1 auto;
      }
      
      .tablet .tabs,
      .desk .tabs {
        display: flex;
        align-items: flex-end;
      }
      .tablet .tab,
      .desk .tab {
        flex: none;
        min-width: 156px;
        padding: 0 18px;
        gap: 10px;
      }
      .tablet ::slotted(*),
      .desk ::slotted(*) {
        margin-left: auto;
      }
    `]}pick(e){e!==this.value&&(this.value=e,this.dispatchEvent(new CustomEvent("change",{detail:e})))}onKey(e){const t=this.options.length,i=this.options.findIndex(e=>e.value===this.value);let n=i;if("ArrowRight"===e.key)n=(i+1)%t;else if("ArrowLeft"===e.key)n=(i-1+t)%t;else if("Home"===e.key)n=0;else{if("End"!==e.key)return;n=t-1}e.preventDefault(),this.pick(this.options[n].value),this.updateComplete.then(()=>this.renderRoot.querySelector('[aria-selected="true"]')?.focus())}render(){const e=this.options.some(e=>e.sub);return B`<div class="${It.layout} ${this.fit?"fit":""}">
      <div class="tabs ${e?"two":""}">
        <div role="tablist" aria-label=${this.label} @keydown=${this.onKey}>
          ${this.options.map(e=>{const t=e.value===this.value;return B`<button role="tab" class="tab ${t?"on":""}" aria-selected=${t?"true":"false"} tabindex=${t?"0":"-1"} @click=${()=>this.pick(e.value)}>
              <span>${e.label}</span> ${e.sub?B`<span class="sub">${e.sub}</span>`:K}
            </button>`})}
        </div>
        <slot></slot>
      </div>
    </div>`}};e([ue({attribute:!1})],Jt.prototype,"options",void 0),e([ue()],Jt.prototype,"value",void 0),e([ue()],Jt.prototype,"label",void 0),e([ue({type:Boolean})],Jt.prototype,"fit",void 0),e([ue({attribute:!1})],Jt.prototype,"panel",void 0),Jt=e([ce("efa-tabs")],Jt);const Qt=o`
  .sec {
    margin: 26px 0 10px;
    font-family: var(--ef-font-narrow);
    font-size: 18px;
    line-height: 1.25;
    font-weight: 700;
    font-stretch: 88%;
  }
  .sec:first-child {
    margin-top: 6px;
  }
  .rows li {
    border-top: 1px solid var(--ef-rule);
  }
  .row {
    width: 100%;
    min-height: 78px;
    padding: 9px 0;
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .thumb {
    width: 60px;
    flex: none;
  }
  .txt {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 2px;
  }
  .t {
    font-family: var(--ef-font-narrow);
    font-size: 17px;
    line-height: 1.25;
    font-weight: 700;
    font-stretch: 88%;
  }
  .meta {
    font-size: 15px;
    line-height: 1.35;
    color: var(--ef-ink-2);
  }
  .row .ic {
    color: var(--ef-ink-2);
  }
  .act {
    width: 100%;
    min-height: 58px;
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 17px;
    font-weight: 600;
    border-top: 1px solid var(--ef-rule);
    transition: background-color 0.15s;
  }
  @media (hover: hover) {
    .row:hover .ic {
      color: var(--ef-ink);
    }
    .act:hover {
      background: var(--ef-card-2);
    }
  }
  .act.danger {
    color: var(--ef-danger);
  }
  .line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 62px;
    font-size: 17px;
    font-weight: 600;
  }
  .hint {
    color: var(--ef-ink-2);
    font-size: 16px;
    line-height: 1.45;
    max-width: 52ch;
  }
  .stack {
    display: grid;
    gap: 10px;
    margin-top: 18px;
  }
`;let ei=class extends de{constructor(){super(),this.recipe=0,this.date="",new Ot(this,Lt)}static{this.styles=[_e,$e,Qt]}disconnectedCallback(){super.disconnectedCallback(),Lt.flushPlanServings()}updated(){Lt.entry({id:this.recipe,date:this.date})||It.closeSheet()}render(){const e={id:this.recipe,date:this.date},t=Lt.entry(e);if(!t)return B``;const i=Lt.day(this.date).note,n=this.date;return B`
      ${null===t.servings?K:B`<div class="line">
            <span>${Re("servings_label")}</span>
            <efa-stepper
              .value=${t.servings}
              .min=${1}
              .max=${99}
              @change=${i=>{const n=t.onList;Lt.setPlanServings(e,i.detail,e=>{e?It.fail(Bt("entry_servings_failed",e)):n&&It.say(Re("entry_servings_listed"))})}}
            ></efa-stepper>
          </div>`}
      <button class="act" @click=${()=>It.openSheet({kind:"plan",dish:{ref:pt(t.id),title:t.name,photo:t.photo,servings:t.servings},move:e})}>${we("move")} ${Re("entry_move")}</button>
      <button class="act" @click=${()=>It.openSheet({kind:"note",date:n})}>${we("note")} ${Re(i?"note_change":"entry_note")}</button>
      <button class="act" @click=${()=>It.openSheet({kind:"pick",date:n})}>${we("plus")} ${Re("entry_more_dish")}</button>
      <button
        class="act danger"
        @click=${()=>{Lt.flushPlanServings(),It.closeSheet(),function(e,t){const i=Lt.holdRemove(e.id,t);It.say(Re("removed"),jt(i.cancel),()=>{i.commit().then(e=>{e.ok||It.fail(Bt("remove_failed",e.failure))})})}(t,n)}}
      >
        ${we("trash")} ${Re("entry_remove")}
      </button>
    `}};e([ue({type:Number})],ei.prototype,"recipe",void 0),e([ue()],ei.prototype,"date",void 0),ei=e([ce("efa-sheet-entry")],ei);const ti=e=>{const t=e.note?`(${e.note})`:"";if(null!==e.amount||e.unit){const s=(i=e.amount,n=e.unit,[null===i?"":st(i),n?ot(n,i??1):""].filter(Boolean).join(" "));return null===e.amount&&s.length>8?{qty:"",note:[s,t].filter(Boolean).join(" ")}:{qty:s,note:t}}var i,n;const s=lt(e.desc);return{qty:s.qty,note:[s.note,t].filter(Boolean).join(" ")}};let ii=class extends de{constructor(){super(),this.lines=[],this.of="",this.large=!1,this.busy=!1,new Ot(this,It)}static{this.styles=[_e,$e,o`
      ul {
        display: grid;
        grid-template-columns: 28px max-content minmax(0, 1fr);
        column-gap: 14px;
        border-bottom: 1px solid var(--ef-rule);
      }
      li,
      button {
        display: grid;
        grid-template-columns: subgrid;
        grid-column: 1 / -1;
      }
      li {
        border-top: 1px solid var(--ef-rule);
      }
      button {
        min-height: 52px;
        padding: 10px 0;
        align-items: center;
        font-size: 17px;
        line-height: 1.3;
      }
      :host([large]) button {
        min-height: 60px;
        font-size: 20px;
      }
      .q {
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        transition: opacity 0.15s;
      }
      :host([busy]) .q {
        opacity: 0.4;
      }
      .n {
        overflow-wrap: anywhere;
      }
      .note {
        color: var(--ef-ink-2);
      }
      
      .note.calc {
        white-space: nowrap;
      }
      .gone {
        margin-left: 6px;
        font-family: var(--ef-font-narrow);
        font-size: 12px;
        font-weight: 700;
        font-stretch: 80%;
        letter-spacing: 0.09em;
        text-transform: uppercase;
        color: var(--ef-danger);
        white-space: nowrap;
      }
      .on .q,
      .on .n,
      .on .note {
        color: var(--ef-ink-2);
        text-decoration: line-through;
      }
    `]}render(){return B`<ul aria-busy=${this.busy?"true":"false"}>
      ${this.lines.map((e,t)=>{const i=`${t}:${e.name}`,n=It.isChecked(this.of,i),{qty:s,note:a}=ti(e);return B`<li>
          <button role="checkbox" aria-checked=${n?"true":"false"} class=${n?"on":""} @click=${()=>It.toggleChecked(this.of,i)}>
            <span class="box">${n?we("check","s"):K}</span>
            <span class="q">${s}</span>
            <span class="n"
              >${e.name}${a?B` <span class="note">${a}</span>`:K}${e.roundedFrom?B` <span class="note calc">(${Re("calculated",{n:rt(e.roundedFrom)})})</span>`:K}${e.missing?B`<span class="gone">${Re("missing_mark")}</span>`:K}</span
            >
          </button>
        </li>`})}
    </ul>`}};e([ue({attribute:!1})],ii.prototype,"lines",void 0),e([ue()],ii.prototype,"of",void 0),e([ue({type:Boolean,reflect:!0})],ii.prototype,"large",void 0),e([ue({type:Boolean,reflect:!0})],ii.prototype,"busy",void 0),ii=e([ce("efa-ingredients")],ii);let ni=class extends de{constructor(){super(),new Ot(this,Lt)}static{this.styles=[_e]}render(){const e=Lt.recipe(this.ref);return e.recipe?B`<efa-ingredients large .lines=${e.recipe.ingredients} of=${ut(Lt.resolve(this.ref))} ?busy=${e.busy}></efa-ingredients>`:B``}};var si;e([ue({attribute:!1})],ni.prototype,"ref",void 0),ni=e([ce("efa-sheet-ingredients")],ni);const ai=120,oi=e=>[...e].length;let ri=class extends de{static{si=this}constructor(){super(),this.date="",this.text=null,this.busy=!1,this.error="",new Ot(this,Lt)}static{this.styles=[_e,$e,Qt,o`
      .count {
        text-align: right;
        font-size: 14px;
        color: var(--ef-ink-2);
        margin-top: 6px;
        font-variant-numeric: tabular-nums;
      }
    `]}firstUpdated(){queueMicrotask(()=>this.input?.focus())}get had(){return Lt.day(this.date).note}get open(){const e=It.sheet;return this.isConnected&&"note"===e?.kind&&e.date===this.date}async write(e,t){if(this.busy)return;this.busy=!0,this.error="";const i=this.date,n=await Lt.planNote(i,e);this.busy=!1,n.ok?(this.open&&It.closeSheet(),si.told(i,e,t)):this.open?this.error=Bt("note_failed",n.failure):It.fail(Bt("note_failed",n.failure),{label:Re("retry"),run:()=>si.send(i,e,t)})}static async send(e,t,i){const n=await Lt.planNote(e,t);n.ok?si.told(e,t,i):It.fail(Bt("note_failed",n.failure),{label:Re("retry"),run:()=>si.send(e,t,i)})}static told(e,t,i){t?It.say(Re("note_saved")):It.say(Re("note_deleted"),{label:Re("undo"),run:async()=>{const t=await Lt.planNote(e,i);t.ok?It.say(Re("note_saved")):It.fail(Bt("note_failed",t.failure))}})}save(e){e.preventDefault();const t=this.had,i=(e=>e.replace(/[\u0000-\u001f\u007f\u0085\u2028\u2029]/g," ").replace(/\s+/g," ").trim())(this.text??t);i===t?It.closeSheet():oi(i)<=ai&&this.write(i,t)}render(){const e=this.had,t=this.text??e;return B`<form @submit=${this.save}>
      <label class="input ${this.error?"bad":""}">
        <input
          id="note-text"
          type="text"
          placeholder=${Re("note_placeholder")}
          aria-label=${Re("note_word")}
          aria-describedby=${this.error?"note-error":K}
          autocomplete="off"
          enterkeyhint="done"
          ?disabled=${this.busy}
          .value=${t}
          @input=${e=>{const t=e.target,i=[...t.value];i.length>ai&&(t.value=i.slice(0,ai).join("")),this.text=t.value,this.error=""}}
        />
      </label>
      ${this.error?B`<p class="error" id="note-error" role="alert">${we("x","s")}<span>${this.error}</span></p>`:K}
      <p class="count">${Re("note_count",{n:oi(t),max:ai})}</p>
      <div class="stack">
        <button class="btn primary block" type="submit" ?disabled=${this.busy}>${this.busy?Re("saving"):Re("save")}</button>
        ${e?B`<button class="btn quiet danger block" type="button" ?disabled=${this.busy} @click=${()=>this.write("",e)}>${Re("note_delete")}</button>`:K}
      </div>
    </form>`}};e([ue()],ri.prototype,"date",void 0),e([ge()],ri.prototype,"text",void 0),e([ge()],ri.prototype,"busy",void 0),e([ge()],ri.prototype,"error",void 0),e([me("input")],ri.prototype,"input",void 0),ri=si=e([ce("efa-sheet-note")],ri);const li=(e,t,i)=>B`<div class="card msg" role="alert">
    <h2 class="t2">${Fe(e,t)}</h2>
    <button class="btn secondary" @click=${i}>${Re("retry")}</button>
  </div>`,di=()=>B`<span class="sr" role="status">${Re("loading")}</span>`,hi=new Set;let ci=!1;const pi=new Set([..."und oder mit ohne in im auf an am aus von vom zu zum zur für dazu nach bei".split(" "),..."and or with without on of the to for from".split(" "),..."à la al alla e con &".split(" ")]);let fi=class extends de{constructor(){super(...arguments),this.text="",this.lines=2,this.reserve=!1,this.drop=!1,this.fitted="",this.units=[]}static{this.styles=o`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      overflow-wrap: break-word;
      max-height: calc(var(--n, 2) * 1lh);
    }
    :host([reserve]) {
      min-height: calc(var(--n, 2) * 1lh);
    }
    .sr {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .last::after {
      content: " …";
      white-space: nowrap;
    }
    .last .p {
      display: none;
    }
    [hidden] {
      display: none;
    }
  `}connectedCallback(){super.connectedCallback(),(()=>{if(ci||!document.fonts)return;ci=!0;const e=()=>{for(const e of hi)e.refit(!0)};document.fonts.addEventListener("loadingdone",e),document.fonts.ready.then(e)})(),hi.add(this),this.observer=new ResizeObserver(()=>this.refit()),this.observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),hi.delete(this),this.observer?.disconnect()}updated(){this.style.setProperty("--n",String(this.lines)),this.refit(!0)}refit(e=!1){const t=this.renderRoot.querySelector(".box"),i=this.clientWidth;if(!t||i<=0)return;const n=`${i}|${this.lines}|${this.text}`;if(!e&&n===this.fitted)return;this.fitted=n;const s=[...t.querySelectorAll(".w")],a=e=>(s.forEach((t,i)=>{t.hidden=i>=e,t.classList.toggle("last",e<s.length&&i===e-1)}),this.scrollHeight<=this.clientHeight+1);if(a(s.length))return;let o=1,r=s.length-1;for(;o<r;){const e=Math.ceil((o+r)/2);a(e)?o=e:r=e-1}for(;o>1&&pi.has(this.units[o-1]?.core.toLowerCase()??"");)o-=1;o=Math.min(o,s.length),a(o)||(this.drop?a(0):s[o-1]?.classList.remove("last"))}render(){return this.units=(e=>{const t=[];return e.split(/\s+/).filter(Boolean).forEach((e,i)=>{(e.match(/[^-]+-*|-+/g)??[e]).forEach((e,n)=>{const s=/^(.+?)([-,;:]+)$/.exec(e);t.push({core:s?s[1]:e,tail:s?s[2]:"",space:i>0&&0===n})})}),t})(this.text),B`<span class="sr">${this.text}</span><span class="box" aria-hidden="true">${this.units.map(e=>B`${e.space?" ":""}<span class="w">${e.core}${e.tail?B`<span class="p">${e.tail}</span>`:""}</span>`)}</span>`}};e([ue()],fi.prototype,"text",void 0),e([ue({type:Number})],fi.prototype,"lines",void 0),e([ue({type:Boolean,reflect:!0})],fi.prototype,"reserve",void 0),e([ue({type:Boolean})],fi.prototype,"drop",void 0),fi=e([ce("efa-clamp")],fi);let ui=class extends de{constructor(){super(...arguments),this.photo=null,this.ratio="4 / 3",this.label="",this.sizes="100vw",this.eager=!1,this.broken=!1}static{this.styles=[_e,o`
      :host {
        overflow: hidden;
        background: var(--ef-ground-2);
      }
      .box {
        position: relative;
        width: 100%;
        max-width: 100%;
        container-type: size;
      }
      .box.fill {
        height: 100%;
      }
      img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .none {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        background: var(--ef-ground-2);
        color: color-mix(in srgb, var(--ef-ink-2) 78%, var(--ef-ground-2));
        font-family: var(--ef-font-narrow);
        font-size: min(44cqw, 72cqh);
        line-height: 1;
        font-weight: 800;
        font-stretch: 78%;
      }
    `]}willUpdate(e){e.has("photo")&&e.get("photo")?.small!==this.photo?.small&&(this.broken=!1)}render(){const e=this.broken?null:this.photo,t="fill"===this.ratio;return B`<div class="box ${t?"fill":""}" style="${t?"":`aspect-ratio:${this.ratio};`}${e?.color?`background:${e.color}`:""}">
      ${e?B`<img
            src=${e.small}
            srcset=${e.large===e.small?K:`${e.small} 480w, ${e.large} 1200w`}
            sizes=${this.sizes}
            alt=""
            draggable="false"
            loading=${this.eager?"eager":"lazy"}
            decoding="async"
            @error=${()=>this.broken=!0}
          />`:B`<div class="none" aria-hidden="true"><span>${this.label.trim().charAt(0).toUpperCase()}</span></div>`}
    </div>`}};e([ue({attribute:!1})],ui.prototype,"photo",void 0),e([ue()],ui.prototype,"ratio",void 0),e([ue()],ui.prototype,"label",void 0),e([ue()],ui.prototype,"sizes",void 0),e([ue({type:Boolean})],ui.prototype,"eager",void 0),e([ge()],ui.prototype,"broken",void 0),ui=e([ce("efa-photo")],ui);let gi=class extends de{constructor(){super(),this.date="",this.q="",this.web=null,this.webFailure=null,this.limit=40,this.seq=0,this.timer=0,new Ot(this,Lt)}static{this.styles=[_e,$e,Qt,o`
      .ideas {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: 148px;
        gap: 12px;
        overflow-x: auto;
        scroll-snap-type: x proximity;
        scroll-padding-left: 20px;
        margin: 0 -20px;
        padding: 4px 20px 8px;
        scrollbar-width: none;
      }
      .ideas::-webkit-scrollbar {
        display: none;
      }
      .idea {
        scroll-snap-align: start;
        display: grid;
        gap: 2px;
        align-content: start;
        min-width: 0;
      }
      .idea efa-photo {
        margin-bottom: 8px;
      }
      .idea .t {
        font-size: 16px;
        hyphens: auto;
        hyphenate-limit-chars: 16 5 5;
        -webkit-hyphenate-limit-before: 5;
        -webkit-hyphenate-limit-after: 5;
      }
      .ideas .skel {
        aspect-ratio: 4 / 3.9;
      }
      .rows + .skel,
      .skel.rowlike {
        height: 60px;
        margin: 9px 0;
      }
      .site {
        margin-top: 10px;
      }
      .said {
        display: grid;
        gap: 10px;
        justify-items: start;
      }
      .more {
        margin-top: 8px;
      }
      .none {
        margin-top: 20px;
      }
    `]}connectedCallback(){super.connectedCallback(),Lt.wantCookbook(),Lt.needIdeas(),Lt.needSources()}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.timer),this.seq+=1}onInput(e){this.q=e.target.value,this.limit=40,this.search(700)}search(e){this.web=null,this.webFailure=null,window.clearTimeout(this.timer);const t=++this.seq,i=this.q.trim();i.length<3||!Lt.canSearch||(this.timer=window.setTimeout(async()=>{try{const e=await Lt.api.search(i);t===this.seq&&(this.web=e)}catch(e){t===this.seq&&(this.webFailure=qe(e))}},e))}pick(e){It.closeSheet(),Zt(e,this.date)}row(e,t,i){const{title:n}=dt(e.title),s=[Qe(t),i].filter(Boolean).join(" · ");return B`<li>
      <button class="row" @click=${()=>this.pick(e)}>
        <efa-photo class="thumb" .photo=${e.photo} ratio="1 / 1" sizes="60px" label=${e.title}></efa-photo>
        <span class="txt"><span class="t"><efa-clamp .lines=${2} .text=${n}></efa-clamp></span>${s?B`<span class="meta">${s}</span>`:K}</span>
        ${we("plus")}
      </button>
    </li>`}ownRow(e){return this.row({ref:pt(e.id),title:e.name,photo:e.photo,servings:null},e.minutes,e.tags[0]??Re("cookbook"))}hitRow(e){const t=e.favorite?Re("cookbook"):Lt.sourceName(e.source)||ct(e.url);return this.row({ref:ft(e.key),title:e.title,photo:Dt(e),servings:null,saved:e.favorite||void 0},e.total_time,t)}idea(e){const{title:t}=dt(e.title);return B`<button class="idea" @click=${()=>this.pick({ref:e.ref,title:e.title,photo:e.photo,servings:e.servings})}>
      <efa-photo .photo=${e.photo} ratio="4 / 3" sizes="148px" label=${e.title}></efa-photo>
      <span class="t"><efa-clamp reserve .lines=${2} .text=${t}></efa-clamp></span>
      <span class="meta">${Qe(e.minutes)}</span>
    </button>`}waitingRows(){return B`${di()}
      <div class="skel rowlike" aria-hidden="true"></div>
      <div class="skel rowlike" aria-hidden="true"></div>`}cookbook(e){if(e.length)return B`<ul class="rows">${e.slice(0,this.limit).map(e=>this.ownRow(e))}</ul>
        ${e.length>this.limit?B`<button class="btn quiet more" @click=${()=>this.limit+=40}>${Re("pick_more")}</button>`:K}`;const t=Lt.cookbookState;return"ready"===t?B`<p class="hint">${Re("pick_cookbook_empty")}</p>`:"error"===t?B`<div class="said" role="alert">
        <p class="hint">${Re("pick_cookbook_failed")}</p>
        <button class="btn secondary small" @click=${()=>Lt.wantCookbook()}>${Re("retry")}</button>
      </div>`:this.waitingRows()}fromWeb(e){if(!Lt.canSearch)return B`<p class="hint">${Re("pick_no_sites")}</p>`;if(this.webFailure)return B`<div class="said" role="alert">
        <p class="hint">${Re("pick_web_failed")}</p>
        <button class="btn secondary small" @click=${()=>this.search(0)}>${Re("retry")}</button>
      </div>`;if(this.q.trim().length<3)return B``;if(!this.web)return this.waitingRows();const t=new Set(e.map(e=>e.source).filter(Boolean)),i=(this.web.hits??[]).filter(e=>!t.has(e.url)),n=(this.web.errors??[]).map(e=>B`<p class="meta site">${Re("pick_site_down",{site:Lt.sourceName(e.source)||e.source})}</p>`);return B`${i.length?B`<ul class="rows">${i.map(e=>this.hitRow(e))}</ul>`:n.length?K:B`<p class="hint">${Re("pick_web_none")}</p>`}${n}`}ideas(){const e=Lt.ideasState,t=Lt.ideas.slice(0,5);return"ready"!==e||t.length?"error"===e?K:B`<h3 class="sec">${Re("pick_ideas")}</h3>
      ${"ready"===e?B`<div class="ideas">${t.map(e=>this.idea(e))}</div>`:B`${di()}
            <div class="ideas" aria-hidden="true">${Array.from({length:3},()=>B`<div class="skel"></div>`)}</div>`}`:K}render(){const e=this.q.trim(),t=e?Lt.find(e):Lt.saved,i=e.length>=3||!Lt.canSearch||this.webFailure;return B`
      <label class="input">
        ${we("search")}
        <input
          type="search"
          id="pick-search"
          placeholder=${Re("search")}
          aria-label=${Re("search_label")}
          enterkeyhint="search"
          autocomplete="off"
          .value=${this.q}
          @input=${this.onInput}
          @keydown=${e=>{"Enter"!==e.key||this.web||this.search(0)}}
        />
        ${this.q?B`<button
              class="icon-btn"
              aria-label=${Re("search_clear")}
              @click=${()=>{this.q="",this.search(0)}}
            >
              ${we("x")}
            </button>`:K}
      </label>
      ${e?B`
            ${t.length?B`<h3 class="sec">${Re("pick_in_cookbook")}</h3>${this.cookbook(t)}`:K}
            ${i?B`<h3 class="sec">${Re("pick_web")}</h3>${this.fromWeb(t.slice(0,this.limit))}`:t.length?K:B`<p class="hint none">${Re("pick_none")}</p>`}
          `:B`
            ${this.ideas()}
            <h3 class="sec">${Re("cookbook")}</h3>
            ${this.cookbook(t)}
          `}
    `}};e([ue()],gi.prototype,"date",void 0),e([ge()],gi.prototype,"q",void 0),e([ge()],gi.prototype,"web",void 0),e([ge()],gi.prototype,"webFailure",void 0),e([ge()],gi.prototype,"limit",void 0),gi=e([ce("efa-sheet-pick")],gi);let mi=class extends de{constructor(){super(),this.from=null,this.servings=0,this.other="",this.wrong="",new Ot(this,Lt)}static{this.styles=[_e,$e,Qt,o`
      .days {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      
      .day {
        min-height: 64px;
        min-width: 0;
        padding: 9px 12px;
        border-radius: 10px;
        border: 2px solid var(--ef-ink);
        display: grid;
        gap: 2px;
        align-content: center;
        transition: background-color 0.15s;
      }
      .day.free {
        border-style: dashed;
        border-color: var(--ef-ink-2);
      }
      .day.now {
        border-color: var(--ef-red);
      }
      @media (hover: hover) {
        .day:hover:not([disabled]) {
          background: var(--ef-card-2);
        }
      }
      .day[disabled] {
        opacity: 0.45;
        cursor: default;
      }
      .dn {
        font-family: var(--ef-font-narrow);
        font-size: 17px;
        line-height: 1.2;
        font-weight: 700;
        font-stretch: 85%;
      }
      .dn span {
        font-family: var(--ef-font);
        font-weight: 450;
        font-stretch: 100%;
        color: var(--ef-ink-2);
      }
      .what {
        font-size: 14px;
        line-height: 1.3;
        color: var(--ef-ink-2);
      }
      
      .date {
        display: flex;
        gap: 8px;
      }
      .date .input {
        position: relative;
        flex: 1;
        min-width: 0;
      }
      .date input {
        min-width: 0;
        font-variant-numeric: tabular-nums;
      }
      
      .date .input .ic {
        position: absolute;
        left: 14px;
        top: 50%;
        margin-top: -12px;
        pointer-events: none;
      }
      .date .input input {
        position: relative;
        align-self: stretch;
        height: auto;
        margin-left: -14px;
        padding-left: 48px;
      }
      .date input::-webkit-calendar-picker-indicator {
        position: absolute;
        left: 0;
        top: 0;
        width: 48px;
        height: 100%;
        margin: 0;
        padding: 0;
        opacity: 0;
        cursor: pointer;
      }
      .date .btn {
        min-height: 52px;
      }
    `]}updated(){this.wrong&&this.renderRoot.querySelector(".error")?.scrollIntoView({block:"nearest"})}choose(e){const t=this.from;if(t){const i=Lt.entry(t);return It.closeSheet(),void(i&&Kt(i,t.date,e))}It.closeSheet(),Zt(this.dish,e,this.servings||null)}submit(e){e.preventDefault();const t=this.other;(e=>{const t=/^(\d{4})-(\d{2})-(\d{2})$/.exec(e);return!!t&&Number(t[1])>=2e3&&Number(t[1])<=2100&&Oe(Ie(e))===e})(t)?t===this.from?.date||this.from&&Lt.entry({id:this.from.id,date:t})?this.wrong="same":this.choose(t):this.wrong="invalid"}day(e,t){const i=Lt.day(e),n=Lt.today,s=null!==t&&i.entries.some(e=>e.id===t),a=this.from?.date===e,o=!i.entries.length&&!i.note,r=a?Re("here_now"):s?Re("planned_lc"):i.entries.length?B`<efa-clamp .lines=${1} .text=${ht(i.entries[0].name)}></efa-clamp>`:i.note?B`<efa-clamp .lines=${1} .text=${i.note}></efa-clamp>`:Re("free_lc");return B`<button class="day ${o?"free":""} ${e===n?"now":""}" ?disabled=${s||a} @click=${()=>this.choose(e)}>
      <span class="dn">${e===n?Re("today"):Ge(e)} <span>${Ve(e)}</span></span>
      <span class="what">${r}</span>
    </button>`}render(){const e=Lt.resolve(this.dish.ref),t="own"===e.kind?e.id:null,i=Lt.today,n=Lt.thisMonday,s=Be(n).filter(e=>e>=i),a=Be(je(n,7)),o=this.dish.servings??(null!==t?tt(Lt.cook(t)?.yields,Lt.defaultServings):null);return B`
      ${this.from||null===o?K:B`<div class="line">
            <span>${Re("servings_label")}</span>
            <efa-stepper .value=${this.servings||o} .min=${1} .max=${99} @change=${e=>this.servings=e.detail}></efa-stepper>
          </div>`}
      <h3 class="sec">${Re("week_this")}</h3>
      <div class="days">${s.map(e=>this.day(e,t))}</div>
      <h3 class="sec">${Re("next_week")}</h3>
      <div class="days">${a.map(e=>this.day(e,t))}</div>
      ${this.from?B`<h3 class="sec">${Re("other_date")}</h3>
            <form class="date" novalidate @submit=${this.submit}>
              <label class="input ${this.wrong?"bad":""}">
                ${we("calendar")}
                <input
                  id="move-date"
                  type="date"
                  min="2000-01-01"
                  max="2100-12-31"
                  aria-label=${Re("date_label")}
                  aria-invalid=${this.wrong?"true":"false"}
                  aria-describedby=${this.wrong?"move-date-error":K}
                  .value=${this.other}
                  @input=${e=>{this.other=e.target.value,this.wrong=""}}
                />
              </label>
              <button class="btn secondary" type="submit">${Re("move_go")}</button>
            </form>
            ${this.wrong?B`<p class="error" id="move-date-error" role="alert">${we("x","s")}<span>${Re("same"===this.wrong?"date_same":"date_invalid")}</span></p>`:K}`:K}
    `}};e([ue({attribute:!1})],mi.prototype,"dish",void 0),e([ue({attribute:!1})],mi.prototype,"from",void 0),e([ge()],mi.prototype,"servings",void 0),e([ge()],mi.prototype,"other",void 0),e([ge()],mi.prototype,"wrong",void 0),mi=e([ce("efa-sheet-plan")],mi);let bi=class extends de{constructor(){super(),this.step=-1,this.lock=null,this.startX=0,this.synced=!1,this.onVisible=()=>{"visible"===document.visibilityState&&this.awake()},this.onKey=e=>{It.sheet||("ArrowRight"===e.key&&this.move(1),"ArrowLeft"===e.key&&this.move(-1))},new Ot(this,Lt,It)}static{this.styles=[_e,$e,Se,o`
      .cook {
        position: fixed;
        inset: 0;
        z-index: 30;
        display: flex;
        flex-direction: column;
        background: var(--ef-card);
      }
      header {
        flex: none;
        padding: var(--ef-safe-top) var(--ef-gr) 0 var(--ef-gl);
      }
      .top-row {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 56px;
        padding-top: 4px;
      }
      .top-row > .icon-btn:first-child {
        margin-left: -10px;
      }
      .name {
        flex: 1;
        min-width: 0;
        font-family: var(--ef-font-narrow);
        font-size: 17px;
        line-height: 1.25;
        font-weight: 700;
        font-stretch: 88%;
      }
      .ing-btn {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        padding: 0 14px;
        border-radius: 10px;
        border: 2px solid color-mix(in srgb, var(--ef-on-linen) 50%, transparent);
        font-size: 15px;
        font-weight: 650;
        transition: background-color 0.15s, border-color 0.15s;
      }
      @media (hover: hover) {
        .ing-btn:hover {
          background: var(--ef-linen-2);
          border-color: var(--ef-on-linen);
        }
      }
      
      .ticks {
        display: flex;
        align-items: flex-end;
        gap: 3px;
        height: 26px;
        margin-top: 6px;
      }
      .tick {
        flex: 1 1 0;
        max-width: 72px;
        min-width: 0;
        height: 14px;
        border-radius: 5px 5px 0 0;
        background: var(--ef-tab);
        transition: height 0.2s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s;
      }
      .tick.done {
        background: var(--ef-tab-done);
      }
      .tick.todo {
        background: transparent;
        border: 2px dashed color-mix(in srgb, var(--ef-on-linen) 60%, transparent);
        border-bottom: 0;
      }
      .tick.on {
        height: 26px;
        background: var(--ef-red);
      }
      main {
        flex: 1;
        min-height: 0;
        display: flex;
        border-top: var(--ef-edge, 4px) solid var(--ef-red);
      }
      .stage {
        flex: 1;
        min-width: 0;
        overflow-y: auto;
        padding: 22px var(--ef-gr) 28px var(--ef-gl);
        scrollbar-color: var(--ef-ink-2) transparent;
      }
      .count {
        display: flex;
        align-items: baseline;
        gap: 10px;
        margin-bottom: 14px;
      }
      .count b {
        font-size: 64px;
        line-height: 0.9;
        font-weight: 800;
        font-family: var(--ef-font-narrow);
        font-stretch: 78%;
        color: var(--ef-red);
        font-variant-numeric: proportional-nums;
      }
      .text {
        max-width: 30em;
        font-size: 24px;
        line-height: 1.42;
        font-weight: 450;
        text-wrap: pretty;
      }
      .ready {
        margin-bottom: 4px;
      }
      .ready + .meta {
        margin-bottom: 18px;
      }
      .said {
        display: grid;
        gap: 18px;
        justify-items: start;
      }
      aside {
        width: 360px;
        flex: none;
        overflow-y: auto;
        padding: 26px 28px 28px var(--ef-gl);
        background: var(--ef-ground);
        scrollbar-color: var(--ef-ink-2) transparent;
      }
      aside .meta {
        margin: 2px 0 14px;
      }
      footer {
        flex: none;
        display: flex;
        gap: 10px;
        padding: 12px var(--ef-gr) calc(12px + var(--ef-safe-bottom)) var(--ef-gl);
        border-top: 1px solid var(--ef-rule);
      }
      footer .btn {
        min-height: 60px;
      }
      footer .primary {
        flex: 1;
        font-size: 19px;
      }
      .plate {
        width: 64px;
        height: 58px;
        margin-bottom: 18px;
      }
      .plate.line {
        width: min(100%, 26em);
        height: 30px;
        margin-bottom: 12px;
      }
      .tablet .text,
      .desk .text {
        font-size: 31px;
        line-height: 1.38;
      }
      .tablet .stage,
      .desk .stage {
        display: grid;
        align-content: center;
        padding: 40px 56px;
      }
      .tablet .count b,
      .desk .count b {
        font-size: 96px;
      }
      .tablet .count,
      .desk .count {
        margin-bottom: 22px;
      }
      .tablet footer,
      .desk footer {
        justify-content: space-between;
      }
      .tablet footer .primary,
      .desk footer .primary {
        flex: 0 1 460px;
      }
      .desk aside {
        width: 440px;
      }
    `]}connectedCallback(){super.connectedCallback(),this.awake(),document.addEventListener("visibilitychange",this.onVisible),window.addEventListener("keydown",this.onKey);const e=St.previous,t=null!==e&&(e===kt({name:"rezept",ref:this.ref})||e===kt({name:"rezept",ref:Lt.resolve(this.ref)}));this.synced=t||"ready"===Lt.planState,Lt.wantRecipe(this.ref,t?null:Lt.plannedServings(this.ref),t)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this.onVisible),window.removeEventListener("keydown",this.onKey),this.lock?.release().catch(()=>{}),this.lock=null}updated(){if(this.synced||"ready"!==Lt.planState)return;this.synced=!0;const e=Lt.plannedServings(this.ref);null!==e&&Lt.wantRecipe(this.ref,e)}async awake(){try{const e=navigator.wakeLock,t=await(e?.request("screen"))??null;if(!this.isConnected)return void t?.release().catch(()=>{});this.lock=t}catch{this.lock=null}}get first(){return"phone"===It.layout?0:1}get current(){return Math.max(this.first,this.step)}move(e){const t=Lt.recipe(this.ref).recipe?.steps.length??0;this.step=Math.min(t,Math.max(this.first,this.current+e))}leave(e){St.back({name:"start"}),e&&It.say(Re("cook_enjoy"))}frame(e){return B`<div class="cook ${It.layout}">
      <header class="field">
        <div class="top-row"><button class="icon-btn" aria-label=${Re("cook_end")} @click=${()=>this.leave(!1)}>${we("x")}</button></div>
        <div class="ticks"></div>
      </header>
      <main><section class="stage">${e}</section></main>
    </div>`}render(){const e=Lt.recipe(this.ref),t=e.recipe;if(!t){if("error"===e.state){const t="not_found"===e.failure?.code;return this.frame(B`<div class="said" role="alert">
            <h2 class="t1">${t?Re("recipe_gone"):Fe(e.failure,"recipe_failed")}</h2>
            ${t?K:B`<button class="btn secondary" @click=${()=>Lt.wantRecipe(this.ref,Lt.plannedServings(this.ref))}>${Re("retry")}</button>`}
          </div>`)}return this.frame(B`${di()}
        <div aria-hidden="true">
          <div class="skel plate"></div>
          <div class="skel plate line"></div>
          <div class="skel plate line"></div>
        </div>`)}const i="phone"===It.layout,n=t.steps.length,s=Math.min(n,this.current),a=e.servings,o=ut(Lt.resolve(this.ref)),{title:r}=dt(t.title),l=B`<efa-ingredients large .lines=${t.ingredients} of=${o} ?busy=${e.busy}></efa-ingredients>`;return B`<div
      class="cook ${It.layout}"
      @pointerdown=${e=>this.startX=e.clientX}
      @pointerup=${e=>{const t=e.clientX-this.startX;"touch"===e.pointerType&&Math.abs(t)>70&&this.move(t<0?1:-1)}}
    >
      <header class="field">
        <div class="top-row">
          <button class="icon-btn" aria-label=${Re("cook_end")} @click=${()=>this.leave(!1)}>${we("x")}</button>
          <h1 class="name"><efa-clamp .lines=${1} .text=${r}></efa-clamp></h1>
          ${i&&s>0?B`<button class="ing-btn" @click=${()=>It.openSheet({kind:"ingredients",ref:this.ref})}>${Re("ingredients")}</button>`:K}
        </div>
        <div
          class="ticks"
          role="progressbar"
          aria-label=${Re("cook_progress")}
          aria-valuemin="0"
          aria-valuemax=${n}
          aria-valuenow=${s}
          aria-valuetext=${0===s?Re("ingredients"):Re("cook_step",{n:s,total:n})}
        >
          ${t.steps.map((e,t)=>B`<span class="tick ${t+1<s?"done":t+1===s?"on":"todo"}"></span>`)}
        </div>
      </header>
      <main>
        ${i?K:B`<aside>
              <h2 class="t2">${Re("ingredients")}</h2>
              <p class="meta">${null!==a?Pe("for_servings",a):K}</p>
              ${l}
            </aside>`}
        <section class="stage" aria-live="polite">
          ${s>0?B`<div>
                <p class="count"><b aria-hidden="true">${s}</b><span class="label" aria-hidden="true">${Re("cook_of",{total:n})}</span><span class="sr">${Re("cook_step",{n:s,total:n})}</span></p>
                <p class="text">${t.steps[s-1]}</p>
              </div>`:i?B`<h2 class="t1 ready">${Re("cook_ready")}</h2>
                  <p class="meta">${[null!==a?Pe("cook_for",a):"",n?"":Re("cook_no_steps")].filter(Boolean).join(". ")}</p>
                  ${l}`:B`<p class="text">${Re("cook_no_steps")}</p>`}
        </section>
      </main>
      <footer>
        <button class="btn secondary" ?disabled=${s<=this.first} @click=${()=>this.move(-1)}>${we("back")} ${Re("back")}</button>
        ${s<n?B`<button class="btn primary" @click=${()=>this.move(1)}>${Re(0===s?"cook_go":"cook_next")} ${we("arrow")}</button>`:B`<button class="btn primary" @click=${()=>this.leave(!0)}>${we("check")} ${Re("cook_done")}</button>`}
      </footer>
    </div>`}};e([ue({attribute:!1})],bi.prototype,"ref",void 0),e([ge()],bi.prototype,"step",void 0),bi=e([ce("efa-view-cook")],bi);let vi=class extends de{constructor(){super(),this.listing=!1,this.asking=!1,this.mending=!1,this.touched=!1,this.synced=!1,new Ot(this,Lt,It)}static{this.styles=[_e,$e,Se,o`
      .recipe {
        padding-bottom: calc(96px + var(--ef-safe-bottom));
      }

      .sheet {
        position: relative;
        background: var(--ef-card);
      }
      .hero {
        position: relative;
      }
      .over {
        position: absolute;
        inset: 0 0 auto 0;
        display: flex;
        gap: 8px;
        padding: 12px var(--ef-gr) 0 var(--ef-gl);
      }
      .over button {
        width: 44px;
        height: 44px;
        border-radius: 10px;
        display: grid;
        place-items: center;
        background: var(--ef-card);
        color: var(--ef-ink);
        transition: background-color 0.15s;
      }
      @media (hover: hover) {
        .over button:hover {
          background: var(--ef-card-2);
        }
      }
      .over button:focus-visible {
        box-shadow: 0 0 0 2px var(--ef-card);
      }
      .over button[aria-pressed="true"] {
        color: var(--ef-red);
      }
      
      .ptab {
        position: absolute;
        left: var(--ef-gl);
        bottom: 0;
        display: flex;
        align-items: center;
        height: 36px;
        padding: 0 14px;
        border-radius: 9px 9px 0 0;
        background: var(--ef-linen);
        color: var(--ef-on-linen);
        font-family: var(--ef-font-narrow);
        font-size: 15px;
        font-weight: 700;
        font-stretch: 85%;
        white-space: nowrap;
      }
      .ptab.now {
        background: var(--ef-red);
        color: var(--ef-on-red);
      }
      .cols {
        padding: 0 var(--ef-gr) 0 var(--ef-gl);
      }
      .head {
        padding-top: 18px;
      }
      .title {
        font-family: var(--ef-font-narrow);
        font-size: 32px;
        line-height: 1.04;
        font-weight: 800;
        font-stretch: 82%;
        letter-spacing: -0.015em;
        text-wrap: balance;
        overflow-wrap: break-word;
      }
      .sub {
        margin-top: 8px;
        font-size: 17px;
        line-height: 1.35;
        color: var(--ef-ink-2);
      }
      .facts {
        display: flex;
        flex-wrap: wrap;
        gap: 2px 16px;
        margin-top: 14px;
        font-size: 16px;
      }
      .head .label {
        margin-top: 6px;
      }
      .src {
        margin-top: 6px;
        font-size: 15px;
        color: var(--ef-ink-2);
      }
      .src a {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        min-height: 44px;
        color: var(--ef-ink);
        font-weight: 650;
        text-decoration: underline;
        text-decoration-thickness: 1.5px;
        text-underline-offset: 4px;
      }
      section {
        margin-top: 34px;
      }
      .sec-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        min-height: 48px;
        margin-bottom: 10px;
      }
      .written {
        margin: -4px 0 12px;
      }
      .steps .t2 {
        margin-bottom: 12px;
      }
      .to-list {
        margin-top: 16px;
      }
      .listed {
        display: flex;
        align-items: flex-start;
        gap: 6px;
        margin-top: 10px;
      }
      .listed .ic {
        margin-top: 1px;
        color: var(--ef-ink);
      }
      
      .notice {
        display: grid;
        gap: 10px;
        margin-bottom: 14px;
        padding: 12px 14px;
        border: 2px dashed var(--ef-ink-2);
        font-size: 16px;
        line-height: 1.4;
      }
      .notice div {
        display: flex;
        flex-wrap: wrap;
        gap: 6px 10px;
      }
      ol li {
        display: grid;
        grid-template-columns: 40px minmax(0, 1fr);
        gap: 8px;
        align-items: start;
        padding: 14px 0 18px;
        border-top: 1px solid var(--ef-rule);
      }
      .n {
        font-family: var(--ef-font-narrow);
        font-size: 30px;
        line-height: 1;
        font-weight: 800;
        font-stretch: 78%;
        font-variant-numeric: tabular-nums;
      }
      ol p {
        max-width: 68ch;
        font-size: 17px;
        line-height: 1.55;
        text-wrap: pretty;
      }
      .bar .primary {
        flex: 1;
      }
      .bar .secondary {
        min-height: 56px;
      }
      .inline {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 26px;
      }
      
      .gone {
        display: grid;
        gap: 16px;
        justify-items: start;
        padding: 40px var(--ef-gr) 44px var(--ef-gl);
      }
      
      .hero.bare {
        height: 56px;
      }
      .hero.bare + .gone {
        padding-top: 24px;
      }
      
      .hero .skel {
        aspect-ratio: 4 / 3;
      }
      .plate {
        width: 78%;
        height: 34px;
      }
      .plate.short {
        width: 46%;
        height: 20px;
        margin: 16px 0 28px;
      }
      
      .phone .wait .head {
        padding-bottom: 18px;
      }
      .phone .wait .plate.short {
        margin-bottom: 0;
      }

      
      .tablet.recipe {
        padding: 28px var(--ef-gr) calc(96px + var(--ef-safe-bottom)) var(--ef-gl);
      }
      .tablet.recipe.tabbed {
        padding-top: 56px;
      }
      .tablet .sheet {
        max-width: 860px;
        margin: 0 auto;
        padding-bottom: 36px;
        border-top: var(--ef-edge, 4px) solid var(--ef-linen);
      }
      .tablet .cols {
        padding: 0 28px;
      }
      .tablet .over {
        padding: 12px 12px 0;
      }
      .tablet .title {
        font-size: 40px;
      }
      .tablet .hero .skel {
        aspect-ratio: 16 / 9;
      }
      .tablet .bar {
        padding-left: max(var(--ef-gl), calc(50% - 430px));
        padding-right: max(var(--ef-gr), calc(50% - 430px));
      }

      
      .desk.recipe {
        max-width: var(--ef-max);
        margin: 0 auto;
        padding: 32px var(--ef-gr) 72px var(--ef-gl);
      }
      .desk.recipe.tabbed {
        padding-top: 60px;
      }
      .desk .sheet {
        border-top: var(--ef-edge, 5px) solid var(--ef-linen);
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
        grid-template-areas: "hero head" "ing steps";
        column-gap: 48px;
      }
      .tablet .sheet.now,
      .desk .sheet.now {
        border-top-color: var(--ef-red);
      }
      .tablet .ptab,
      .desk .ptab {
        left: 0;
        bottom: 100%;
        margin-bottom: var(--ef-edge, 4px);
      }
      .desk .hero {
        grid-area: hero;
      }
      .desk .over {
        padding: 12px 12px 0;
      }
      .desk .cols {
        display: contents;
      }
      .desk .head {
        grid-area: head;
        align-self: center;
        padding: 28px 44px 28px 0;
      }
      .desk .title {
        font-size: 48px;
      }
      .desk .sub {
        font-size: 19px;
      }
      .desk .facts {
        font-size: 17px;
      }
      .desk .ing {
        grid-area: ing;
        margin-top: 36px;
        padding: 0 0 44px 44px;
      }
      .desk .steps {
        grid-area: steps;
        margin-top: 36px;
        padding: 0 44px 44px 0;
      }
      .desk ol p {
        font-size: 18px;
      }
      .desk .gone,
      .desk .hero.bare {
        grid-column: 1 / -1;
      }
      .desk .gone {
        padding: 56px 44px;
      }
      .desk .hero.bare + .gone {
        padding-top: 24px;
      }
      .desk .wait .head {
        padding-left: 0;
      }
    `]}connectedCallback(){super.connectedCallback(),this.open(null!==St.restore)}willUpdate(e){const t=e.get("ref");t&&(gt(Lt.resolve(t),Lt.resolve(this.ref))?Lt.wantRecipe(this.ref,null,!0):this.open(!1))}open(e){this.touched=!1,this.asking=!1,this.synced=e||"ready"===Lt.planState,Lt.wantRecipe(this.ref,e?null:Lt.plannedServings(this.ref),e)}updated(){if(!this.synced&&"ready"===Lt.planState){this.synced=!0;const e=Lt.plannedServings(this.ref);this.touched||null===e||Lt.wantRecipe(this.ref,e)}const e=Lt.resolve(this.ref);gt(e,this.ref)||(It.moveChecked(ut(this.ref),ut(e)),St.replace({name:"rezept",ref:e}))}entryForList(e,t){if("own"!==e.kind)return null;for(const i of Lt.plannedOn(e.id)){const n=Lt.entry({id:e.id,date:i});if(n&&!n.onList&&(null===n.servings||n.servings===t))return{id:e.id,date:i}}return null}async putOnList(e,t,i){if(this.listing)return;this.listing=!0;const n=this.entryForList(t,i);try{n?await Gt([n]):await Yt(t,e.scalable?i:null)}finally{this.listing=!1}}async mend(e,t){this.mending||(this.mending=!0,await(t?async function(e){const t=await Lt.forgetMissing(e);t.ok?It.say(Re("missing_forgotten")):It.fail(Bt("missing_forget_failed",t.failure))}(e):async function(e){const t=await Lt.restoreMissing(e);t.ok?t.value.left>0?It.fail(Re("missing_restored_part")):It.say(Re("missing_restored")):It.fail(Bt("missing_restore_failed",t.failure))}(e)),this.mending=!1,this.asking=!1)}back(){return B`<button aria-label=${Re("back")} @click=${()=>St.back({name:"start"})}>${we("back")}</button>`}placeholder(e,t){if("error"===e.state){const i="not_found"===e.failure?.code;return B`<div class="recipe ${t}">
        <article class="sheet">
          <div class="hero bare"><div class="over">${this.back()}</div></div>
          <div class="gone" role="alert">
            <h1 class="t2">${i?Re("recipe_gone"):Fe(e.failure,"recipe_failed")}</h1>
            ${i?B`<a class="btn primary" href=${At({name:"start"})}>${Re("to_start")}</a>`:B`<button class="btn secondary" @click=${()=>Lt.wantRecipe(this.ref,Lt.plannedServings(this.ref))}>${Re("retry")}</button>`}
          </div>
        </article>
      </div>`}return B`<div class="recipe ${t}" aria-busy="true">
      ${di()}
      <article class="sheet wait">
        <div class="hero">
          <div class="skel"></div>
          <div class="over">${this.back()}</div>
        </div>
        <div class="cols">
          <header class="head" aria-hidden="true">
            <div class="skel plate"></div>
            <div class="skel plate short"></div>
          </header>
        </div>
      </article>
    </div>`}missing(e,t){return B`<div class="notice" role="status">
      <p>${this.asking?Re("missing_ask"):Pe("missing",e.missing.length)}</p>
      <div>
        ${this.asking?B`<button class="btn secondary small" @click=${()=>this.asking=!1}>${Re("cancel")}</button>
              <button class="btn quiet small danger" ?disabled=${this.mending} @click=${()=>this.mend(t,!0)}>${Re("missing_yes")}</button>`:B`<button class="btn secondary small" ?disabled=${this.mending} @click=${()=>this.mend(t,!1)}>${Re("missing_restore")}</button>
              <button class="btn quiet small" ?disabled=${this.mending} @click=${()=>this.asking=!0}>${Re("missing_forget")}</button>`}
      </div>
    </div>`}render(){const e=It.layout,t=Lt.recipe(this.ref),i=t.recipe;if(!i)return this.placeholder(t,e);const n=Lt.resolve(this.ref),s=Lt.isSaved(n),{title:a,sub:o}=dt(i.title),r=Lt.today,l=t.servings,d="own"===n.kind?Lt.plannedOn(n.id):[],h=d.includes(r),c={ref:n,title:i.title,photo:i.photo,servings:i.scalable?l:tt(i.base,Lt.defaultServings)},p=()=>It.openSheet({kind:"plan",dish:c}),f=At({name:"kochen",ref:n}),u=h?B`<a class="btn primary" href=${f}>${Re("cook_now")}</a>
          <button class="btn secondary" @click=${p}>${Re("plan")}</button>`:B`<button class="btn primary" @click=${p}>${Re("plan")}</button>
          <a class="btn secondary" href=${f}>${Re("cook")}</a>`,g=d.length?d[0]===r||d[0]===je(r,1)?Xe(d[0],r):Ye(d[0]):"",m=g?B`<p class="ptab ${h?"now":""}">${Re("planned_for",{day:g})}</p>`:K,b=[Qe(i.minutes),i.ingredients.length?Pe("count_ingredients",i.ingredients.length):"",i.steps.length?Pe("count_steps",i.steps.length):""].filter(Boolean),v=ct(i.url),y=v?(k="from_site",x={site:B`<a href=${i.url} target="_blank" rel="noopener noreferrer" aria-label=${Re("to_source",{site:v})} title=${Re("to_source",{site:v})}>${v} ${we("external","s")}</a>`},Ae[ze][k].split(/(\{\w+\})/).map(e=>{const t=/^\{(\w+)\}$/.exec(e);return t&&t[1]in x?x[t[1]]:e})):"own"===n.kind?Re("from_cookbook"):Lt.sourceName(i.sourceId);var k,x;const w="own"===n.kind?d.find(e=>Lt.entry({id:n.id,date:e})?.onList):void 0,_=i.photo||"desk"===e?"tablet"===e?"16 / 9":"4 / 3":"16 / 6";return B`<div class="recipe ${e} ${g?"tabbed":""}">
      <article class="sheet ${h?"now":""}">
        ${"phone"===e?K:m}
        <div class="hero">
          <efa-photo .photo=${i.photo} ratio=${_} sizes=${"desk"===e?"50vw":"100vw"} eager label=${i.title}></efa-photo>
          <div class="over">
            ${this.back()}
            <span class="grow"></span>
            <button aria-pressed=${s?"true":"false"} aria-label=${Re(s?"heart_off":"heart_on")} @click=${()=>Vt(n)}>${we("heart",s?"fill":"")}</button>
          </div>
          ${"phone"===e?m:K}
        </div>
        <div class="cols">
          <header class="head">
            <h1 class="title">${a}</h1>
            ${o?B`<p class="sub">${o}</p>`:K}
            ${b.length?B`<p class="facts">${b.map(e=>B`<span>${e}</span>`)}</p>`:K}
            ${i.tags.length?B`<p class="label">${i.tags.slice(0,3).join(" · ")}</p>`:K}
            ${y?B`<p class="src">${y}</p>`:K}
            ${"desk"===e?B`<div class="inline">${u}</div>`:K}
          </header>
          <section class="ing">
            <header class="sec-row">
              <h2 class="t2">${Re("ingredients")}</h2>
              ${i.scalable&&null!==l?B`<efa-stepper
                    .value=${l}
                    .min=${1}
                    .max=${99}
                    unit=${Re("servings_unit")}
                    @change=${e=>{this.touched=!0,Lt.setRecipeServings(n,e.detail,e=>It.fail(Bt("servings_failed",e)))}}
                  ></efa-stepper>`:null!==l?B`<span class="meta">${Pe("for_servings",l)}</span>`:K}
            </header>
            ${i.scalable&&null!==i.base&&null!==l&&i.base!==l?B`<p class="meta written">${Pe("in_recipe",i.base)}</p>`:K}
            ${i.missing.length&&null!==i.id?this.missing(i,i.id):K}
            <efa-ingredients .lines=${i.ingredients} of=${ut(n)} ?busy=${t.busy}></efa-ingredients>
            <button class="btn secondary block to-list" ?disabled=${this.listing||t.busy} @click=${()=>this.putOnList(i,n,l)}>${this.listing?Re("listing"):Re("to_list")}</button>
            ${w?B`<p class="meta listed">${we("check","s")}<span>${Re("on_list_for",{day:Wt(w)})}</span></p>`:K}
          </section>
          ${i.steps.length?B`<section class="steps">
                <h2 class="t2">${Re("method")}</h2>
                <ol>
                  ${i.steps.map((e,t)=>B`<li><span class="n" aria-hidden="true">${t+1}</span><p>${e}</p></li>`)}
                </ol>
              </section>`:K}
        </div>
      </article>
      ${"desk"===e?K:B`<div class="bar safe">${u}</div>`}
    </div>`}};e([ue({attribute:!1})],vi.prototype,"ref",void 0),e([ge()],vi.prototype,"listing",void 0),e([ge()],vi.prototype,"asking",void 0),e([ge()],vi.prototype,"mending",void 0),vi=e([ce("efa-view-recipe")],vi);let yi=class extends de{constructor(){super(),this.ratio="4 / 3",this.sizes="50vw",this.sub=!1,new Ot(this,Lt)}static{this.styles=[_e,$e,Se,o`
      :host {
        min-width: 0;
      }
      article {
        position: relative;
        height: 100%;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .media {
        position: relative;
      }
      .media a {
        display: block;
      }
      .on-photo {
        position: absolute;
        right: 8px;
        width: 44px;
        height: 44px;
        border-radius: 10px;
        display: grid;
        place-items: center;
        transition: background-color 0.15s, transform 0.1s;
      }
      .on-photo:active {
        transform: translateY(1px);
      }
      .on-photo:focus-visible {
        box-shadow: 0 0 0 2px var(--ef-card);
      }
      .heart {
        top: 8px;
        background: var(--ef-card);
        color: var(--ef-ink);
      }
      .heart[aria-pressed="true"] {
        color: var(--ef-red);
      }
      .add {
        bottom: 8px;
        background: var(--ef-primary);
        color: var(--ef-on-primary);
      }
      @media (hover: hover) {
        .add:hover {
          background: var(--ef-primary-2);
        }
        .text:hover .t3 {
          text-decoration: underline;
          text-decoration-thickness: 2px;
          text-underline-offset: 3px;
        }
      }
      .text {
        flex: 1;
        display: flex;
        flex-direction: column;
        padding: 12px 14px 14px;
      }
      .t3 {
        hyphens: auto;
        hyphenate-limit-chars: 16 5 5;
        -webkit-hyphenate-limit-before: 5;
        -webkit-hyphenate-limit-after: 5;
      }
      .subline {
        margin-top: 2px;
        font-size: 15px;
        line-height: 1.35;
        color: var(--ef-ink-2);
      }
      .line {
        display: flex;
        flex-wrap: wrap;
        gap: 0 8px;
        margin-top: auto;
        padding-top: 8px;
        font-size: 14px;
        line-height: 1.35;
        color: var(--ef-ink-2);
      }
      .line b {
        font-weight: 600;
        color: var(--ef-ink);
      }
    `]}render(){const e=this.dish,t=Lt.resolve(e.ref),i=Lt.isSaved(t),{title:n,sub:s}=dt(e.title),a=At({name:"rezept",ref:t}),o=i?Re("cookbook"):Lt.sourceName(e.sourceId)||ct(e.url),r=Qe(e.minutes);return B`<article class="card">
      <div class="media">
        <a href=${a} tabindex="-1" aria-hidden="true"><efa-photo .photo=${e.photo} ratio=${this.ratio} sizes=${this.sizes} label=${e.title}></efa-photo></a>
        <button class="on-photo heart" aria-pressed=${i?"true":"false"} aria-label=${Re(i?"heart_off_named":"heart_on_named",{title:n})} @click=${()=>Vt(t)}>
          ${we("heart",i?"fill":"")}
        </button>
        <button class="on-photo add" aria-label=${Re("plan_named",{title:n})} @click=${()=>It.openSheet({kind:"plan",dish:{ref:t,title:e.title,photo:e.photo,servings:e.servings}})}>${we("plus")}</button>
      </div>
      <a class="text" href=${a}>
        <h3 class="t3"><efa-clamp .lines=${2} .text=${n}></efa-clamp></h3>
        ${this.sub&&s?B`<p class="subline"><efa-clamp .lines=${1} .text=${s}></efa-clamp></p>`:K}
        <p class="line">${r?B`<b>${r}</b>`:K}<span>${o}</span></p>
      </a>
    </article>`}};e([ue({attribute:!1})],yi.prototype,"dish",void 0),e([ue()],yi.prototype,"ratio",void 0),e([ue()],yi.prototype,"sizes",void 0),e([ue({type:Boolean})],yi.prototype,"sub",void 0),yi=e([ce("efa-recipe-card")],yi);let ki=class extends de{constructor(){super(),new Ot(this,Lt,It)}static{this.styles=[_e,$e,Se,o`
      
      .days {
        grid-auto-flow: row;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        margin-top: 42px;
      }
      .tablet .days {
        margin-top: 30px;
      }
      .desk .days {
        margin-top: 22px;
      }
      
      .days .tab.on {
        animation: rise 0.45s cubic-bezier(0.16, 1, 0.3, 1) 0.1s backwards;
      }
      @keyframes rise {
        from {
          height: var(--tab-h);
        }
      }
      .desk .days .tab {
        justify-content: flex-start;
        gap: 8px;
        padding: 0 12px;
      }
      .tab b {
        font-weight: 700;
      }
      .desk .tab b {
        font-size: 17px;
      }
      .tt {
        flex: 1;
        min-width: 0;
        font-size: 15px;
        line-height: 1.2;
        font-weight: 450;
        font-stretch: 92%;
        white-space: normal;
        text-align: left;
      }
      .done .tt {
        text-decoration: line-through;
      }

      .lead {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
      .tablet .lead {
        gap: 16px;
      }
      
      .desk .lead {
        grid-template-columns: minmax(0, 1fr) 340px;
        gap: 28px;
        align-items: stretch;
      }

      
      .today {
        min-width: 0;
      }
      .photo {
        display: block;
      }
      .in {
        padding: 14px 16px 18px;
      }
      .txt {
        display: block;
      }
      @media (hover: hover) {
        .txt:hover .t1,
        a.nx:hover .nt,
        .listc a:hover .t3 {
          text-decoration: underline;
          text-decoration-thickness: 2px;
          text-underline-offset: 3px;
        }
      }
      .sub {
        margin-top: 4px;
        color: var(--ef-ink-2);
      }
      .facts {
        display: flex;
        flex-wrap: wrap;
        gap: 2px 14px;
        margin-top: 10px;
      }
      .txt .label {
        margin-top: 6px;
      }
      .actions {
        display: grid;
        gap: 10px;
        margin-top: 16px;
      }
      .also {
        margin-top: 12px;
      }
      .tablet .today.has,
      .desk .today.has {
        display: grid;
        grid-template-columns: minmax(0, 54%) minmax(0, 1fr);
      }
      .tablet .photo,
      .desk .photo {
        position: relative;
      }
      .tablet .photo::before,
      .desk .photo::before {
        content: "";
        display: block;
        aspect-ratio: 430 / 372;
      }
      .tablet .photo efa-photo,
      .desk .photo efa-photo,
      .tablet .photo .skel,
      .desk .photo .skel {
        position: absolute;
        inset: 0;
      }
      .tablet .in,
      .desk .in {
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      .tablet .in {
        padding: 22px 24px 24px;
      }
      .desk .in {
        padding: 26px 30px 28px;
      }
      .tablet .sub,
      .desk .sub {
        margin-top: 8px;
        font-size: 19px;
      }
      .tablet .facts,
      .desk .facts {
        gap: 2px 18px;
        margin-top: 16px;
        font-size: 17px;
      }
      .tablet .txt .label,
      .desk .txt .label {
        margin-top: 8px;
      }
      .tablet .actions,
      .desk .actions {
        margin-top: 26px;
      }
      .desk .actions .primary {
        min-height: 58px;
        font-size: 19px;
      }
      
      .today.none .in {
        display: grid;
        gap: 18px;
        justify-content: stretch;
        justify-items: start;
        align-content: start;
      }
      .today.none .acts {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      
      .photo .skel {
        background: var(--ef-ground-2);
      }
      .phone .photo .skel {
        aspect-ratio: 179 / 113;
      }
      .plate {
        height: 30px;
        width: 72%;
      }
      .plate.short {
        width: 44%;
        height: 20px;
        margin-top: 14px;
      }
      .plate.button {
        width: 100%;
        height: 56px;
        margin-top: 22px;
      }

      
      .side {
        display: grid;
        gap: 12px;
        align-content: start;
        min-width: 0;
        margin-top: 2px;
      }
      .tablet .side {
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 16px;
      }
      
      .desk .side {
        display: flex;
        flex-direction: column;
        margin-top: 14px;
      }
      .desk .side .nx {
        flex: none;
      }
      .desk .side .nx ~ .listc {
        margin-top: auto;
      }
      .nx {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .next {
        flex: 1;
        display: grid;
        align-content: start;
        gap: 2px;
        padding: 12px 16px 16px;
      }
      .tablet .next {
        padding: 12px 18px 18px;
      }
      .desk .next {
        padding: 12px 18px 14px;
      }
      .nt {
        font-size: 19px;
        line-height: 1.25;
        font-weight: 650;
      }
      
      .tablet .nx ~ .listc {
        margin-top: 30px;
      }
      .listc {
        display: grid;
        gap: 14px;
        padding: 14px 16px 16px;
      }
      .desk .listc,
      .tablet .listc {
        padding: 14px 18px 18px;
      }
      .listc a {
        display: grid;
        gap: 2px;
        min-height: 44px;
        align-content: center;
      }
      .listc .t3 {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .listc .btn {
        justify-self: start;
      }

      
      .quiet {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px 18px;
      }
      .sites {
        margin-bottom: 12px;
      }
      .row.busy {
        opacity: 0.5;
      }
      .row .skel {
        aspect-ratio: 4 / 3.9;
      }
    `]}tab(e,t,i){const n=e.entries[0],s=Ke(e.date),a=e.date===t,o=a?"on":`${e.date<t?"done":""} ${n?"":e.note?"note":"open"}`,r=B`<b>${Ge(e.date)}</b>`,l=e=>i?B`<efa-clamp class="tt" drop .lines=${1} .text=${e}></efa-clamp>`:K;if(n){const{title:e}=dt(n.name);return B`<a class="tab ${o}" href=${n.id>0?At({name:"rezept",ref:pt(n.id)}):K} aria-label=${Re("day_is",{day:s,what:e})} aria-current=${a?"date":K}>
        ${r}${l(ht(n.name))}
      </a>`}return e.note?B`<button class="tab ${o}" aria-label=${Re("day_is",{day:s,what:e.note})} aria-current=${a?"date":K} @click=${()=>It.openSheet({kind:"note",date:e.date})}>
        ${r}${l(e.note)}
      </button>`:B`<button class="tab ${o}" aria-label=${Re("day_free",{day:s})} aria-current=${a?"date":K} @click=${()=>It.openSheet({kind:"pick",date:e.date})}>
      ${r}${l(Re("open_lc"))}
    </button>`}today(e,t){const i=e.date,n=e.entries[0];if(!n)return B`<article class="card red today none">
        <div class="in">
          ${e.note?B`<div>
                  <h2 class="t1">${e.note}</h2>
                  <p class="sub">${Re("today_note")}</p>
                </div>
                <div class="acts">
                  <button class="btn secondary" @click=${()=>It.openSheet({kind:"pick",date:i})}>${Re("pick_anyway")}</button>
                  <button class="btn quiet" @click=${()=>It.openSheet({kind:"note",date:i})}>${Re("note_change")}</button>
                </div>`:B`<h2 class="t1">${Re("today_none")}</h2>
                <button class="btn primary" @click=${()=>It.openSheet({kind:"pick",date:i})}>${Re("pick_dish")}</button>`}
        </div>
      </article>`;const s=Lt.cook(n.id),{title:a,sub:o}=dt(n.name),r=[ct(s?.source)||Re("cookbook"),...(s?.tags??[]).slice(0,2)].join(" · "),l=[Qe(s?.minutes),n.servings?et(n.servings):""].filter(Boolean),d=pt(n.id),h=n.id>0?At({name:"rezept",ref:d}):K;return B`<article class="card red today has">
      <a class="photo" href=${h} tabindex="-1" aria-hidden="true">
        <efa-photo .photo=${n.photo} ratio=${t?"fill":"179 / 113"} sizes=${"desk"===It.layout?"40vw":t?"54vw":"100vw"} eager label=${n.name}></efa-photo>
      </a>
      <div class="in">
        <a class="txt" href=${h}>
          <h2 class="t1"><efa-clamp .lines=${3} .text=${a}></efa-clamp></h2>
          ${o?B`<p class="sub"><efa-clamp .lines=${2} .text=${o}></efa-clamp></p>`:K}
          ${l.length?B`<p class="facts">${l.map(e=>B`<span>${e}</span>`)}</p>`:K}
          <p class="label">${r}</p>
        </a>
        <div class="actions">
          <a class="btn primary" href=${n.id>0?At({name:"kochen",ref:d}):K}>${Re("cook_now")}</a>
          ${t?B`<a class="btn secondary" href=${h}>${Re("recipe_view")}</a>`:K}
        </div>
        ${e.entries.length>1?B`<p class="meta also">${Pe("today_more",e.entries.length-1)}</p>`:K}
      </div>
    </article>`}lead(e,t){const i="phone"!==It.layout,n=Lt.pending(t),s=Lt.listOpen;return B`<div class="lead">
      ${this.today(Lt.day(e),i)}
      <div class="side">
        ${Lt.upcoming(2).map(e=>{const{title:t}=dt(e.name),i=[Qe(Lt.cook(e.id)?.minutes),e.servings?et(e.servings):""].filter(Boolean).join(" · ");return B`<a class="nx" href=${e.id>0?At({name:"rezept",ref:pt(e.id)}):K}>
            <span class="dtab"><b>${Ke(e.date)}</b> ${Ve(e.date)}</span>
            <span class="card next">
              <span class="nt"><efa-clamp .lines=${2} .text=${t}></efa-clamp></span>
              ${i?B`<span class="meta">${i}</span>`:K}
            </span>
          </a>`})}
        <section class="card listc">
          <a href=${vt}>
            <h2 class="t3">${null===s?Re("list_plain"):s?Pe("list_open",s):Re("list_empty")} ${we("right","s")}</h2>
            ${n.length?B`<p class="meta">${Pe("list_missing",n.length)}</p>`:K}
          </a>
          ${n.length?B`<button class="btn secondary small" @click=${()=>Gt(n)}>${Re("list_put")}</button>`:K}
        </section>
      </div>
    </div>`}skeleton(e){return B`<div class="lead" aria-busy="true">
      ${di()}
      <div class="card red today ${e?"has":""}" aria-hidden="true">
        <div class="photo"><div class="skel"></div></div>
        <div class="in">
          <div class="skel plate"></div>
          <div class="skel plate short"></div>
          <div class="skel plate button"></div>
        </div>
      </div>
    </div>`}ideas(){const e=Lt.ideasState,t="desk"===It.layout?4:6,i=Lt.ideas.slice(0,t);let n;return n="ready"===e&&i.length?B`${Lt.ideasFromSites?K:B`<p class="hint sites">${Re("ideas_sites_down")}</p>`}
        <div class="row ${Lt.ideasBusy?"busy":""}" aria-busy=${Lt.ideasBusy?"true":"false"}>
          ${i.map(e=>B`<efa-recipe-card .dish=${e} ratio="4 / 3" sizes=${"(min-width: 1100px) 25vw, (min-width: 700px) 34vw, 72vw"} sub></efa-recipe-card>`)}
        </div>`:"ready"===e?B`<p class="hint">${Re("ideas_empty")}</p>`:"error"===e?B`<div class="quiet" role="alert">
        <p class="hint">${Re("ideas_failed")}</p>
        <button class="btn secondary small" @click=${()=>Lt.needIdeas()}>${Re("retry")}</button>
      </div>`:B`${di()}
        <div class="row" aria-hidden="true">${Array.from({length:t},()=>B`<div class="skel"></div>`)}</div>`,B`<section>
      <header class="sec-head">
        <h2 class="t2">${Re("ideas_title")}</h2>
        ${"ready"===e?B`<button class="icon-btn" aria-label=${Re("ideas_more")} ?disabled=${Lt.ideasBusy} @click=${()=>Lt.otherIdeas()}>${we("refresh")}</button>`:K}
      </header>
      ${n}
    </section>`}render(){const e=Lt.boardState(),t="ready"===e,i=Lt.today,n=Lt.thisMonday;return B`<div class="page ${It.layout} ${It.navTop?"top":""}">
      <header class="field">
        <div class="field-in">
          <div class="word-row">
            <h1 class="word">${Re("start_word")}</h1>
            ${t?B`<a class="status" href=${At({name:"woche"})}>${Re("start_planned",{n:Lt.plannedDays(n)})} ${we("right","s")}</a>`:K}
          </div>
          ${t?B`<nav class="tabs days" aria-label=${Re("start_week")}>${Lt.week(n).map(e=>this.tab(e,i,"desk"===It.layout))}</nav>`:B`<div class="tabs days" aria-hidden="true">${"error"===e?K:Array.from({length:7},()=>B`<span class="tab wait"></span>`)}</div>`}
        </div>
      </header>
      <div class="body">
        ${t?this.lead(i,n):"error"===e?li(Lt.planFailure,"start_failed",()=>Lt.retry()):this.skeleton("phone"!==It.layout)}
        ${"error"===e?K:this.ideas()}
      </div>
    </div>`}};ki=e([ce("efa-view-start")],ki);let xi=class extends de{constructor(){super(),this.chosen=null,this.drag=null,this.overDate="",this.refocus=!1,new Ot(this,Lt,It)}static{this.styles=[_e,$e,Se,o`
      efa-tabs {
        display: block;
      }
      efa-tabs,
      .tabs.wait {
        margin-top: 36px;
      }
      .tablet efa-tabs,
      .tablet .tabs.wait {
        margin-top: 30px;
      }
      .desk efa-tabs,
      .desk .tabs.wait {
        margin-top: 22px;
      }
      
      .tablet .tabs.wait,
      .desk .tabs.wait {
        display: flex;
      }
      .tablet .tabs.wait .tab,
      .desk .tabs.wait .tab {
        flex: none;
        width: 160px;
      }
      
      .panel.bare {
        border-top: 0;
      }
      
      .panel:not(.bare) > .msg {
        border-top: 0;
      }

      
      .state {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px 24px;
        padding: 14px 16px 16px;
        border-top: 0;
      }
      .tablet .state,
      .desk .state {
        padding: 16px 24px 18px;
      }
      .state .txt {
        flex: 1 1 280px;
        display: grid;
        gap: 2px;
      }
      .state .meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 2px 8px;
      }
      .state .ic {
        color: var(--ef-ink);
      }
      
      .weeknav {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 10px;
        margin: 0 -12px;
      }
      .weeknav .btn {
        gap: 4px;
      }

      .days {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 18px;
        margin-top: 20px;
      }
      .tablet .days {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 26px 16px;
        margin-top: 26px;
      }
      
      .desk .days {
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 12px;
        margin-top: 26px;
      }
      .day {
        display: flex;
        flex-direction: column;
        min-width: 0;
        --day: var(--ef-linen);
        --on-day: var(--ef-on-linen);
      }
      .day.noted {
        --day: var(--ef-senf);
        --on-day: var(--ef-on-senf);
      }
      .day.past {
        --day: var(--ef-tab-done);
        --on-day: var(--ef-on-tab-done);
      }
      .day.past.noted {
        --day: color-mix(in srgb, var(--ef-senf) 45%, var(--ef-ground));
        --on-day: var(--ef-ink);
      }
      .day.now {
        --day: var(--ef-red);
        --on-day: var(--ef-on-red);
      }
      .day.over {
        outline: 3px dashed var(--ef-red);
        outline-offset: 6px;
      }
      .desk .day.over {
        outline-offset: 3px;
      }

      
      .dtab {
        margin-top: 6px;
      }
      .desk .dtab {
        padding: 0 10px;
      }
      .day.now .dtab {
        height: 36px;
        margin-top: 0;
        font-size: 16px;
      }
      .day.past .dtab {
        text-decoration: line-through;
      }
      .day.free:not(.now) .dtab {
        background: transparent;
        color: var(--ef-ink-2);
        border: 2px dashed var(--ef-ink-2);
        border-bottom: 0;
      }
      .day.now .slot {
        border-color: var(--ef-red);
      }
      .day .entry {
        border-top-color: var(--day);
      }
      .day.past .notec {
        border-top-color: color-mix(in srgb, var(--ef-senf) 45%, var(--ef-ground));
      }

      
      .entry {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .entry + .entry {
        margin-top: 8px;
      }
      .media {
        display: block;
      }
      .entry-row {
        flex: 1;
        display: flex;
        align-items: flex-start;
        gap: 2px;
        padding: 10px 4px 12px 14px;
      }
      .entry-text {
        flex: 1;
        min-width: 0;
        min-height: 44px;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-content: start;
        gap: 4px;
        padding-top: 2px;
      }
      .entry-text .t3 {
        hyphens: auto;
        hyphenate-limit-chars: 16 5 5;
        -webkit-hyphenate-limit-before: 5;
        -webkit-hyphenate-limit-after: 5;
      }
      @media (hover: hover) {
        a.entry-text:hover .t3 {
          text-decoration: underline;
          text-decoration-thickness: 2px;
          text-underline-offset: 3px;
        }
        .pick:hover,
        .empty .btn:hover {
          background: var(--ef-ground-2);
          color: var(--ef-ink);
        }
      }
      .facts span + span::before {
        content: " · ";
      }
      
      .desk .day .entry-row {
        position: relative;
        display: block;
        padding: 10px 10px 4px;
      }
      .desk .day .entry-text {
        display: flex;
        flex-direction: column;
        height: 100%;
        padding-top: 0;
      }
      .desk .day .entry-text .t3 {
        font-size: 17px;
      }
      .desk .day .entry-text .facts {
        display: flex;
        flex-wrap: wrap;
        align-content: center;
        gap: 0 8px;
        min-height: 44px;
        margin-top: auto;
        padding: 4px 38px 0 0;
        font-size: 14px;
      }
      .desk .day .facts span + span::before {
        content: none;
      }
      .desk .day .entry-row .icon-btn {
        position: absolute;
        right: 0;
        bottom: 4px;
      }
      .entry[draggable="true"] {
        cursor: grab;
      }
      .entry.dragging {
        opacity: 0.4;
      }

      
      .phone .past .entry,
      .loose .entry {
        flex-direction: row;
        align-items: center;
      }
      .phone .past .media,
      .loose .media {
        width: 72px;
        flex: none;
        align-self: stretch;
      }
      .phone .past .entry-row {
        align-items: center;
        padding: 8px 4px 8px 12px;
      }
      .past .media {
        opacity: 0.7;
      }
      .past .entry-text .t3 {
        color: var(--ef-ink-2);
      }

      
      .notec {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 14px;
      }
      .entry + .notec {
        margin-top: 8px;
      }
      .note-text {
        flex: 1;
        min-width: 0;
        min-height: 48px;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 0;
        font-size: 17px;
        line-height: 1.3;
        font-weight: 600;
        overflow-wrap: anywhere;
      }
      .tablet .notec.alone,
      .desk .notec.alone {
        flex: 1;
        flex-direction: column;
        align-items: stretch;
        padding: 14px 14px 10px 16px;
      }
      .tablet .alone .note-text,
      .desk .alone .note-text {
        flex: 1;
        align-items: flex-start;
        font-family: var(--ef-font-narrow);
        font-size: 22px;
        line-height: 1.2;
        font-weight: 750;
        font-stretch: 88%;
      }
      .tablet .alone .note-text .ic,
      .desk .alone .note-text .ic {
        margin-top: 4px;
      }
      .desk .notec.alone {
        padding: 12px 10px 6px;
      }
      .desk .alone .note-text {
        gap: 8px;
        font-size: 19px;
      }
      .desk .notec .btn {
        margin-left: -8px;
        padding: 0 8px;
      }
      .notec .btn {
        align-self: flex-start;
        margin-left: -12px;
      }

      
      .empty {
        flex: 1;
        display: flex;
        min-width: 0;
        padding: 0;
      }
      .pick {
        flex: 1;
        min-height: 60px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 8px 12px;
        font-weight: 650;
        transition: background-color 0.15s, color 0.15s;
      }
      .empty .btn {
        border-left: 2px dashed var(--ef-ink-2);
        border-radius: 0;
        padding: 0 16px;
        color: var(--ef-ink-2);
      }
      .tablet .empty,
      .desk .empty {
        flex-direction: column;
        min-height: 220px;
      }
      .tablet .pick,
      .desk .pick {
        flex-direction: column;
      }
      .tablet .empty .btn,
      .desk .empty .btn {
        border-left: 0;
        border-top: 2px dashed var(--ef-ink-2);
        min-height: 48px;
      }
      .desk .pick {
        padding: 8px 6px;
        text-align: center;
      }

      
      .loose {
        display: flex;
        flex-direction: column;
        margin-top: 30px;
      }
      .loose ul {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
        gap: 0 16px;
        overflow: hidden;
      }
      .loose li {
        display: flex;
        min-width: 0;
        margin-top: -1px;
        border-top: 1px solid var(--ef-rule);
      }
      .loose .media efa-photo {
        height: 100%;
        min-height: 72px;
      }
      
      .loose-row {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0 4px;
        padding: 8px 4px 8px 12px;
      }
      .loose-row .entry-text {
        flex: 1 1 140px;
        align-content: center;
        padding-top: 0;
      }
      .loose-acts {
        display: flex;
        align-items: center;
        margin-left: auto;
      }
      .loose-acts .btn {
        padding: 0 8px;
      }

      
      .days .skel {
        min-height: 96px;
      }
      .tablet .days .skel,
      .desk .days .skel {
        min-height: 250px;
      }
    `]}updated(){const e=this.renderRoot.querySelector("efa-tabs"),t=this.renderRoot.querySelector("[role=tabpanel]");if(e&&e.panel!==t&&(e.panel=t),this.refocus){this.refocus=!1;const e=this.renderRoot.querySelector(".state .t3");e&&!this.renderRoot.querySelector(".state .primary, .bar .primary")&&(e.tabIndex=-1,e.focus({preventScroll:!0}))}}get monday(){return this.chosen??Lt.thisMonday}choose(e){this.chosen=e===Lt.thisMonday?null:e,Lt.needWeek(e)}drop(e){const t=this.drag;this.drag=null,this.overDate="";const i=t&&Lt.entry(t);t&&i&&t.date!==e&&Kt(i,t.date,e)}entry(e,t,i,n){const{title:s}=dt(e.name),a="desk"===It.layout,o=e.id>0?At({name:"rezept",ref:pt(e.id)}):K,r=Qe(Lt.cook(e.id)?.minutes);return B`<article
      class="card entry ${this.drag?.id===e.id&&this.drag.date===t?"dragging":""}"
      draggable=${a&&e.id>0?"true":"false"}
      @dragstart=${i=>{this.drag={id:e.id,date:t},i.dataTransfer?.setData("text/plain",s),i.dataTransfer&&(i.dataTransfer.effectAllowed="move")}}
      @dragend=${()=>{this.drag=null,this.overDate=""}}
    >
      <a class="media" href=${o} tabindex="-1" aria-hidden="true" draggable="false">
        <efa-photo .photo=${e.photo} ratio=${i} sizes=${n} label=${e.name}></efa-photo>
      </a>
      <div class="entry-row">
        <a class="entry-text" href=${o} draggable="false">
          <h3 class="t3"><efa-clamp ?reserve=${"tablet"===It.layout} .lines=${a?3:2} .text=${s}></efa-clamp></h3>
          <p class="facts">${r?B`<span>${r}</span>`:K}${e.servings?B`<span>${et(e.servings)}</span>`:K}</p>
        </a>
        <button class="icon-btn" aria-label=${Re("entry_more",{title:s})} ?disabled=${e.id<=0} @click=${()=>It.openSheet({kind:"entry",id:e.id,date:t})}>${we("more")}</button>
      </div>
    </article>`}day(e,t){const i="phone"===It.layout,n=e.date<t,s=e.date===t,a=Ke(e.date),o=e.entries.length>0||!!e.note,r="desk"===It.layout,l=i?n?"1 / 1":"16 / 9":r?"4 / 5":"4 / 3",d=i?n?"72px":"100vw":r?"14vw":"31vw",h=r?Ge(e.date):a,c=()=>It.openSheet({kind:"pick",date:e.date}),p=()=>It.openSheet({kind:"note",date:e.date});return B`<section
      class="day ${n?"past":""} ${s?"now":""} ${o?"":"free"} ${e.note&&!e.entries.length?"noted":""} ${this.overDate===e.date?"over":""}"
      aria-label="${a}, ${Ve(e.date)}"
      @dragover=${t=>{this.drag&&(t.preventDefault(),this.overDate=e.date)}}
      @drop=${t=>{t.preventDefault(),this.drop(e.date)}}
    >
      <h2 class="dtab">${s?B`<b>${Re("today")}</b> ${h}`:B`<b>${h}</b>`} ${Ve(e.date)}</h2>
      ${e.entries.map(t=>this.entry(t,e.date,l,d))}
      ${e.note?B`<div class="card senf notec ${e.entries.length?"":"alone"}">
            <button class="note-text" aria-label=${Re("note_edit",{note:e.note})} @click=${p}>${we("note","s")}<span>${e.note}</span></button>
            ${e.entries.length?K:i?B`<button class="icon-btn" aria-label=${Re("dish_for",{day:a})} @click=${c}>${we("plus")}</button>`:B`<button class="btn quiet small" aria-label=${Re("dish_for",{day:a})} @click=${c}>${Re("pick_dish")}</button>`}
          </div>`:K}
      ${o?K:B`<div class="slot empty">
            <button class="pick" aria-label=${Re("dish_for",{day:a})} @click=${c}>${we("plus")}<span>${Re("pick_dish")}</span></button>
            <button class="btn quiet small" aria-label=${Re("note_for",{day:a})} @click=${p}>${Re("note_word")}</button>
          </div>`}
    </section>`}loose(e){return B`<section class="loose" aria-label=${Re("loose_title")}>
      <h2 class="dtab"><b>${Re("loose_title")}</b></h2>
      <ul class="card">
        ${e.map(e=>{const{title:t}=dt(e.name),i=At({name:"rezept",ref:pt(e.id)});return B`<li>
            <article class="entry">
              <a class="media" href=${i} tabindex="-1" aria-hidden="true"><efa-photo .photo=${e.photo} ratio="fill" sizes="72px" label=${e.name}></efa-photo></a>
              <div class="loose-row">
                <a class="entry-text" href=${i}><h3 class="t3"><efa-clamp .lines=${2} .text=${t}></efa-clamp></h3></a>
                <div class="loose-acts">
                  <button class="btn quiet small" aria-label=${Re("loose_day_for",{title:t})} @click=${()=>It.openSheet({kind:"plan",dish:{ref:pt(e.id),title:e.name,photo:e.photo,servings:e.servings}})}>
                    ${Re("loose_day")}
                  </button>
                  <button class="icon-btn" aria-label=${Re("loose_remove",{title:t})} @click=${()=>function(e){const t=Lt.holdRemove(e.id,null);It.say(Re("loose_removed"),jt(t.cancel),()=>{t.commit().then(e=>{e.ok||It.fail(Bt("remove_failed",e.failure))})})}(e)}>${we("trash")}</button>
                </div>
              </div>
            </article>
          </li>`})}
      </ul>
    </section>`}render(){const e=Lt.today,t=Lt.thisMonday,i=je(t,-7),n=this.monday,s="ready"===Lt.boardState()||this.monday!==Lt.thisMonday,a=[n<t?n:i,t,je(t,7),je(t,14)],o=[a[0]===i?Re("week_last"):Re("week_from",{date:Ve(a[0])}),Re("week_this"),Re("week_next"),Re("week_from",{date:Ve(a[3])})],r=Lt.boardState(n),l="ready"===r?Lt.pending(n):[],d=Lt.week(n),h=!l.length&&d.some(t=>t.date>=e&&t.entries.length),c=l.length>0&&!It.navTop,p=Lt.unscheduled,f=()=>{this.refocus=!0,Gt(l)},u="ready"===r?B`<div class="card state">
              <div class="txt">
                <p class="t3">${Re("week_days_planned",{n:Lt.plannedDays(n)})}</p>
                <p class="meta">
                  <span class="num">${Je(n)}</span>
                  ${l.length?B`<span>${Pe("week_missing",l.length)}</span>`:K}
                  ${h?B`<span>${Re("week_listed")}</span>${we("check","s")}`:K}
                </p>
              </div>
              ${n<t?B`<div class="weeknav">
                    <button class="btn quiet small" @click=${()=>this.choose(je(n,-7))}>${we("back","s")} ${Re("week_before")}</button>
                    ${n<i?B`<button class="btn quiet small" @click=${()=>this.choose(je(n,7))}>${Re("week_after")} ${we("right","s")}</button>`:K}
                  </div>`:l.length&&It.navTop?B`<button class="btn primary" @click=${f}>${Re("to_list")}</button>`:K}
            </div>
            <div class="days">${d.map(t=>this.day(t,e))}</div>
            ${p.length?this.loose(p):K}`:"error"===r?li(Lt.weekFailure(n),"week_failed",()=>n===t?Lt.retry():Lt.retryWeek(n)):B`${di()}
              <div class="days" aria-hidden="true">${Array.from({length:7},()=>B`<div class="skel"></div>`)}</div>`;return B`<div class="page ${It.layout} ${It.navTop?"top":""}" style=${c?"--ef-bar-h: 81px":""}>
      <header class="field">
        <div class="field-in">
          <div class="word-row"><h1 class="word">${Re("week_word")}</h1></div>
          ${s?B`<efa-tabs
                fit
                label=${Re("week_choose")}
                .options=${a.map((e,t)=>({value:e,label:o[t],sub:"ready"===Lt.weekState(e)?Re("week_count",{n:Lt.plannedDays(e)}):""}))}
                .value=${n}
                @change=${e=>this.choose(e.detail)}
              ></efa-tabs>`:B`<div class="tabs wait" aria-hidden="true">${"error"===Lt.boardState()?K:Array.from({length:4},()=>B`<span class="tab wait"></span>`)}</div>`}
        </div>
      </header>
      <div class="body">
        <div class="panel ${s?"":"bare"}" role="tabpanel" aria-label="${o[a.indexOf(n)]}, ${Je(n)}" aria-busy=${"loading"===r||"idle"===r?"true":"false"}>${u}</div>
      </div>
      ${c?B`<div class="bar"><button class="btn primary block" @click=${f}>${Re("to_list")}</button></div>`:K}
    </div>`}};e([ge()],xi.prototype,"chosen",void 0),e([ge()],xi.prototype,"drag",void 0),e([ge()],xi.prototype,"overDate",void 0),xi=e([ce("efa-view-week")],xi);const wi=()=>[{name:"start",label:Re("nav_start"),icon:"home",href:At({name:"start"})},{name:"woche",label:Re("nav_week"),icon:"calendar",href:At({name:"woche"})},{name:"rezepte",label:Re("nav_recipes"),icon:"cards",href:bt},{name:"einkauf",label:Re("nav_shopping"),icon:"basket",href:vt}],_i=()=>{let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e},$i=(e,t)=>{for(let i=t;i;i=i.parentNode??(i instanceof ShadowRoot?i.host:null))if(i===e)return!0;return!1};let Si=class extends de{constructor(){super(),this.hadSheet=!1,this.opener=null,this.page=St.epoch,this.onReturn=()=>{"visible"===document.visibilityState&&Lt.visit(St.route,!0)},this.onLeave=()=>{Lt.flushPlanServings(),It.hush()},new Ot(this,Lt,It)}connectedCallback(){super.connectedCallback(),this.offRoute=St.subscribe(()=>this.onRoute()),document.addEventListener("visibilitychange",this.onReturn),window.addEventListener("pagehide",this.onLeave),Lt.visit(St.route,!0)}disconnectedCallback(){super.disconnectedCallback(),this.offRoute?.(),document.removeEventListener("visibilitychange",this.onReturn),window.removeEventListener("pagehide",this.onLeave),this.onLeave()}onRoute(){const e=St.restore;It.closeSheet(),Lt.visit(St.route),this.requestUpdate();const t=St.epoch!==this.page;this.page=St.epoch,this.updateComplete.then(()=>setTimeout(()=>{ke.scrollTo(e??0),t&&this.focusView()},0))}async focusView(){const e=_i();if(e&&e!==document.body&&!$i(this,e)&&!$i(e,this))return;const t=this.renderRoot.querySelector("main")?.firstElementChild;await(t?.updateComplete);const i=t?.shadowRoot?.querySelector("h1");i&&(i.tabIndex=-1,i.focus({preventScroll:!0}))}static{this.styles=[_e,$e,o`
      
      .head {
        background: var(--ef-linen);
        color: var(--ef-on-linen);
        --ef-focus: var(--ef-on-linen);
      }
      .head-in {
        display: flex;
        align-items: center;
        gap: 2px;
        max-width: var(--ef-max);
        min-height: calc(52px + var(--ef-safe-top));
        margin: 0 auto;
        padding: calc(8px + var(--ef-safe-top)) var(--ef-gr) 0 var(--ef-gl);
      }
      .head-in > .icon-btn:first-child {
        margin-left: -10px;
      }
      
      .band {
        height: var(--ef-safe-top);
        background: var(--ef-linen);
      }
      .brand {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        font-size: 17px;
        font-weight: 700;
      }
      .date {
        font-size: 14px;
        font-weight: 500;
        color: var(--ef-on-linen-2);
        white-space: nowrap;
      }
      .head.top {
        position: sticky;
        top: 0;
        z-index: 20;
      }
      .head.top .head-in {
        gap: 0;
        min-height: calc(64px + var(--ef-safe-top));
        padding-top: calc(10px + var(--ef-safe-top));
        padding-bottom: 10px;
      }
      .head.top .icon-btn:first-child {
        margin-right: 6px;
      }
      .head.top .brand {
        margin-right: 34px;
        font-size: 20px;
        font-weight: 800;
      }
      .head nav {
        display: flex;
        gap: 26px;
      }
      .head nav a {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 44px;
        min-height: 44px;
        font-size: 17px;
        font-weight: 600;
      }
      .head nav a::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        bottom: 5px;
        height: 3px;
        background: transparent;
        transition: background-color 0.15s;
      }
      @media (hover: hover) {
        .head nav a:hover::after {
          background: var(--ef-linen-2);
        }
      }
      .head nav a[aria-current="page"]::after {
        background: var(--ef-red);
      }
      .head.top .date {
        font-size: 16px;
      }

      .tabbar {
        position: fixed;
        inset: auto 0 0 0;
        z-index: 20;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        padding: 0 var(--ef-safe-right) 0 var(--ef-safe-left);
        background: var(--ef-card);
        border-top: 1px solid var(--ef-rule);
      }
      .tabbar a {
        display: grid;
        justify-items: center;
        align-content: start;
        gap: 6px;
        margin-top: -1px;
        padding: 14px 0 max(12px, var(--ef-safe-bottom));
        border-top: 4px solid transparent;
        font-size: 13px;
        line-height: 18px;
        font-weight: 600;
        color: var(--ef-ink-2);
        transition: color 0.15s, border-color 0.15s;
      }
      .tabbar a[aria-current="page"] {
        color: var(--ef-ink);
        border-top-color: var(--ef-red);
      }
      .tabbar a:focus-visible {
        outline-offset: -4px;
      }

      .toast {
        position: fixed;
        left: 50%;
        transform: translateX(-50%);
        z-index: 60;
        display: flex;
        align-items: center;
        gap: 10px;
        width: max-content;
        max-width: min(560px, calc(100% - 24px));
        min-height: 52px;
        padding: 4px 4px 4px 16px;
        border-radius: 10px;
        background: var(--ef-primary);
        color: var(--ef-on-primary);
        --ef-focus: var(--ef-on-primary);
        box-shadow: var(--ef-shadow-pop);
        font-size: 16px;
        font-weight: 600;
        line-height: 1.3;
        animation: pop 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .toast span {
        padding: 8px 12px 8px 0;
      }
      .toast button {
        min-height: 44px;
        padding: 0 14px;
        border-radius: 8px;
        border: 2px solid color-mix(in srgb, var(--ef-on-primary) 55%, transparent);
        font-weight: 700;
        white-space: nowrap;
        transition: border-color 0.15s;
      }
      @media (hover: hover) {
        .toast button:hover {
          border-color: var(--ef-on-primary);
        }
      }
      @keyframes pop {
        from {
          opacity: 0;
          transform: translate(-50%, 10px);
        }
      }
    `]}willUpdate(){It.sheet&&!this.hadSheet&&(this.opener=_i())}updated(){const e=!!It.sheet;if(!e&&this.hadSheet){const e=this.opener?.isConnected?this.opener:this.renderRoot.querySelector(".toast button");e?.focus({preventScroll:!0})}this.hadSheet=e}view(e){switch(e.name){case"woche":return B`<efa-view-week></efa-view-week>`;case"rezept":return B`${ye(St.epoch,B`<efa-view-recipe .ref=${e.ref}></efa-view-recipe>`)}`;case"kochen":return B`${ye(St.epoch,B`<efa-view-cook .ref=${e.ref}></efa-view-cook>`)}`;default:return B`<efa-view-start></efa-view-start>`}}sheet(e){let t,i="",n="",s="";switch(e.kind){case"pick":i=Ye(e.date),n=Re("pick_sub"),t=B`<efa-sheet-pick .date=${e.date}></efa-sheet-pick>`;break;case"plan":i=e.move?Re("move_title"):Re("plan_title"),n=dt(e.dish.title).title,t=B`<efa-sheet-plan .dish=${e.dish} .from=${e.move??null}></efa-sheet-plan>`;break;case"entry":i=dt(Lt.entry(e)?.name??"").title,n=Ye(e.date),t=B`<efa-sheet-entry .recipe=${e.id} .date=${e.date}></efa-sheet-entry>`;break;case"note":i=Re("note_word"),n=Ye(e.date),s="senf",t=B`<efa-sheet-note .date=${e.date}></efa-sheet-note>`;break;case"ingredients":{const s=Lt.recipe(e.ref).servings;i=Re("ingredients"),n=null!==s?Pe("for_servings",s):"",t=B`<efa-sheet-ingredients .ref=${e.ref}></efa-sheet-ingredients>`;break}}return B`${ye(e.kind,B`<efa-sheet heading=${i} sub=${n} edge=${s} ?wide=${"phone"!==It.layout} @closed=${()=>It.closeSheet()}>${t}</efa-sheet>`)}`}toast(e,t,i){const n=It.sheet?"top: calc(12px + var(--ef-safe-top))":`bottom: calc(var(--ef-nav-h, 0px) + ${t}px${i?"":" + var(--ef-safe-bottom)"})`;return B`<div class="toast" role=${e.alert?"alert":"status"} style=${n}>
      <span>${e.text}</span>
      ${e.action?B`<button @click=${()=>It.act()}>${e.action.label}</button>`:K}
    </div>`}head(e,t,i){const n=B`<span class="date">${s=Lt.today,Ze({weekday:"long",day:"numeric",month:"long"}).format(Ie(s))}</span>`;var s;const a=It.menu?B`<button class="icon-btn" aria-label=${Re("menu")} @click=${()=>ke.toggleMenu()}>${we("menu")}</button>`:K;return It.navTop?B`<header class="head top" ?inert=${i}>
        <div class="head-in">
          ${a}
          <a class="brand" href=${At({name:"start"})}>${Re("app_name")}</a>
          <nav aria-label=${Re("nav_label")}>${wi().map(e=>B`<a href=${e.href} aria-current=${t===e.name?"page":K}>${e.label}</a>`)}</nav>
          <span class="grow"></span>
          ${n}
        </div>
      </header>`:e?B`<header class="head" ?inert=${i}>
      <div class="head-in">
        ${a}
        <span class="brand">${Re("app_name")}</span>
        <span class="grow"></span>
        ${n}
      </div>
    </header>`:B`<div class="band"></div>`}render(){const e=St.route,t="start"===e.name||"woche"===e.name,i="kochen"===e.name,n=!It.navTop&&t,s=(e=>"rezept"===e.name||"kochen"===e.name?"rezepte":e.name)(e),a=!!It.sheet,o=It.navTop||"woche"!==e.name?"desk"!==It.layout&&"rezept"===e.name?100:16:96;return B`<div class="app" style="--ef-nav-h: ${n?"calc(66px + max(12px, var(--ef-safe-bottom)))":"0px"}">
      ${i?K:this.head(t,s,a)}
      <main ?inert=${a}>${this.view(e)}</main>
      ${n?B`<nav class="tabbar" aria-label=${Re("nav_label")} ?inert=${a}>
            ${wi().map(e=>B`<a href=${e.href} aria-current=${s===e.name?"page":K}>${we(e.icon)}<span>${e.label}</span></a>`)}
          </nav>`:K}
      ${It.sheet?this.sheet(It.sheet):K}
      ${It.toast?ye(It.toast.id,this.toast(It.toast,o,n)):K}
    </div>`}};Si=e([ce("efa-frame")],Si);const Ai="eatfresh-app-fonts",zi=[{file:"archivo-latin-ext.woff2",range:"U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF"},{file:"archivo-latin.woff2",range:"U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"}];function Ei(e){if(document.getElementById(Ai))return;let t="";try{t=new URL(e).searchParams.get("v")??""}catch{}const i=document.createElement("style");i.id=Ai,i.textContent=function(e){const t=e?`?v=${encodeURIComponent(e)}`:"",i=zi.map(e=>`@font-face {\n  font-family: "Archivo EF";\n  font-style: normal;\n  font-weight: 400 800;\n  font-stretch: 62% 125%;\n  font-display: swap;\n  src: url("/eatfresh_static/fonts/${e.file}${t}") format("woff2");\n  unicode-range: ${e.range};\n}\n`).join("");return i+'@font-face {\n  font-family: "Archivo EF Fallback Narrow";\n  src: local("HelveticaNeue-CondensedBold"), local("Helvetica Neue Condensed Bold"), local("Arial Narrow Bold"), local("ArialNarrow-Bold"), local("AvenirNextCondensed-Bold"), local("Roboto Condensed Bold"), local("RobotoCondensed-Bold");\n  font-weight: 100 900;\n  font-stretch: 50% 200%;\n  size-adjust: 105%;\n  ascent-override: 83.8%;\n  descent-override: 20%;\n  line-gap-override: 0%;\n}\n@font-face {\n  font-family: "Archivo EF Fallback";\n  src: local("Helvetica Neue"), local("HelveticaNeue"), local("Arial"), local("ArialMT");\n  font-weight: 100 549;\n  font-stretch: 50% 200%;\n  size-adjust: 98%;\n  ascent-override: 89.8%;\n  descent-override: 21.4%;\n  line-gap-override: 0%;\n}\n@font-face {\n  font-family: "Archivo EF Fallback";\n  src: local("Helvetica Neue Bold"), local("HelveticaNeue-Bold"), local("Arial Bold"), local("Arial-BoldMT");\n  font-weight: 550 900;\n  font-stretch: 50% 200%;\n  size-adjust: 96%;\n  ascent-override: 91.7%;\n  descent-override: 21.9%;\n  line-gap-override: 0%;\n}\n'}(t),document.head.appendChild(i)}class Ci extends HTMLElement{constructor(){super(...arguments),this.panel=null,this._hass=null,this._route=null,this._narrow=!1,this.scroller=null}set hass(e){this._hass=e,this.isConnected&&this.follow()}get hass(){return this._hass}set narrow(e){this._narrow=!!e,this.isConnected&&this.follow()}get narrow(){return this._narrow}set route(e){this._route=e,this.isConnected&&(ke.prefix=this.basePath(),St.sync())}get route(){return this._route}connectedCallback(){if(Ei(import.meta.url),!this.scroller){const e=this.attachShadow({mode:"open"}),t=document.createElement("style");t.textContent='\n:host {\n  --ef-linen: #1f4b3f;\n  --ef-linen-2: #2b5e50;\n  --ef-on-linen: #fcfbf7;\n  --ef-on-linen-2: #c5d6cc;\n  --ef-ground: #e7ede3;\n  --ef-ground-2: #d7e0d2;\n  --ef-card: #fcfbf7;\n  --ef-card-2: #eef0e8;\n  --ef-ink: #1b1f23;\n  --ef-ink-2: #56605a;\n  --ef-rule: #c7d3c1;\n  --ef-red: #d0473b;\n  --ef-on-red: #ffffff;\n  --ef-senf: #e3a417;\n  --ef-on-senf: #1b1f23;\n  --ef-primary: #1b1f23;\n  --ef-primary-2: #30373d;\n  --ef-on-primary: #fcfbf7;\n  --ef-danger: #ad3227;\n  --ef-tab: #fcfbf7;\n  --ef-on-tab: #1b1f23;\n  --ef-tab-done: #99aca4;\n  --ef-on-tab-done: #1b1f23;\n  --ef-scrim: rgba(17, 28, 24, 0.5);\n  --ef-shadow-sheet: 0 -10px 36px rgba(17, 28, 24, 0.2);\n  --ef-shadow-pop: 0 2px 6px rgba(17, 28, 24, 0.12), 0 10px 30px rgba(17, 28, 24, 0.22);\n\n  --ef-font: "Archivo EF", Archivo, "Archivo EF Fallback", "Helvetica Neue", Arial, ui-sans-serif, system-ui, sans-serif;\n  --ef-font-narrow: "Archivo EF", Archivo, "Archivo EF Fallback Narrow", "Arial Narrow", "Roboto Condensed", "Archivo EF Fallback", "Helvetica Neue", Arial, sans-serif;\n\n  --ef-max: 1440px;\n  --ef-edge: 4px;\n  --ef-safe-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));\n  --ef-safe-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));\n  --ef-safe-left: var(--safe-area-content-inset-left, var(--safe-area-inset-left, env(safe-area-inset-left, 0px)));\n  --ef-safe-right: var(--safe-area-content-inset-right, var(--safe-area-inset-right, env(safe-area-inset-right, 0px)));\n  --ef-gl: max(16px, var(--ef-safe-left));\n  --ef-gr: max(16px, var(--ef-safe-right));\n\n  color-scheme: light;\n  scrollbar-color: var(--ef-ink-2) transparent;\n}\n:host([data-ha-dark]) {\n  --ef-linen: #235447;\n  --ef-linen-2: #2f6657;\n  --ef-on-linen: #f3f1e8;\n  --ef-on-linen-2: #b9cdc2;\n  --ef-ground: #0f1513;\n  --ef-ground-2: #1c2622;\n  --ef-card: #19231f;\n  --ef-card-2: #25312c;\n  --ef-ink: #f1efe6;\n  --ef-ink-2: #a9b6ad;\n  --ef-rule: #2e3c37;\n  --ef-red: #d0473b;\n  --ef-on-red: #ffffff;\n  --ef-senf: #e3a417;\n  --ef-on-senf: #1b1f23;\n  --ef-primary: #f1efe6;\n  --ef-primary-2: #fbfaf2;\n  --ef-on-primary: #141a18;\n  --ef-danger: #ff9285;\n  --ef-tab: #151d1a;\n  --ef-on-tab: #f1efe6;\n  --ef-tab-done: #6a9182;\n  --ef-on-tab-done: #141a18;\n  --ef-scrim: rgba(0, 0, 0, 0.64);\n  --ef-shadow-sheet: 0 -10px 36px rgba(0, 0, 0, 0.5);\n  --ef-shadow-pop: 0 2px 6px rgba(0, 0, 0, 0.4), 0 10px 30px rgba(0, 0, 0, 0.5);\n  color-scheme: dark;\n}\n@container ef-panel (min-width: 700px) {\n  .ef-scroll {\n    --ef-gl: max(28px, var(--ef-safe-left));\n    --ef-gr: max(28px, var(--ef-safe-right));\n  }\n}\n@container ef-panel (min-width: 1100px) {\n  .ef-scroll {\n    --ef-gl: max(56px, var(--ef-safe-left));\n    --ef-gr: max(56px, var(--ef-safe-right));\n    --ef-edge: 5px;\n  }\n}\n:host {\n  display: block;\n  position: relative;\n  height: 100%;\n  overflow: hidden;\n  contain: layout paint;\n  container: ef-panel / inline-size;\n  background: var(--ef-ground);\n  color: var(--ef-ink);\n  -webkit-tap-highlight-color: transparent;\n}\n.ef-scroll {\n  position: absolute;\n  inset: 0;\n  overflow-x: hidden;\n  overflow-y: auto;\n  overscroll-behavior-y: contain;\n  -webkit-overflow-scrolling: touch;\n  background: var(--ef-ground);\n  color: var(--ef-ink);\n  font-family: var(--ef-font);\n  font-size: 16px;\n  line-height: 1.4;\n  -webkit-font-smoothing: antialiased;\n  -webkit-text-size-adjust: 100%;\n  text-size-adjust: 100%;\n}\n::selection {\n  background: var(--ef-senf);\n  color: var(--ef-on-senf);\n}\nimg { max-width: 100%; }\n[hidden] { display: none !important; }\n',this.scroller=document.createElement("div"),this.scroller.className="ef-scroll",e.append(t,this.scroller),e.addEventListener("click",e=>this.onClick(e))}ke.host=this,ke.scroller=this.scroller,ke.prefix=this.basePath(),It.followWidth(this),St.enter(),this.follow(),this.scroller.firstElementChild||this.mount()}basePath(){return this._route?.prefix?this._route.prefix.replace(/\/+$/,""):this.panel?.url_path?`/${this.panel.url_path}`:"/eatfresh-neu"}follow(){const e=this._hass;if(!e)return;const t=!ke.hass;ke.hass=e,this.toggleAttribute("data-ha-dark",!!e.themes?.darkMode),It.setMenu(this._narrow||"always_hidden"===e.dockedSidebar),function(e){const t=(e??"").trim()||"en",i=/^de(-|_|$)/i.test(t)?"de":"en";let n=/^(de|en)(-|$)/i.test(t)?t:i;try{new Intl.DateTimeFormat(n)}catch{n=i}return(i!==ze||n!==Ee)&&(ze=i,Ee=n,Ce=new Intl.PluralRules(i),!0)}(e.locale?.language??e.language)&&this.scroller?.firstElementChild&&this.mount(),t&&Lt.visit(St.route,!0)}mount(){this.scroller?.replaceChildren(document.createElement("efa-frame"))}onClick(e){if(e.defaultPrevented||0!==e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const t=e.composedPath().find(e=>e instanceof HTMLAnchorElement);if(!t||!t.hasAttribute("href")||t.target||t.hasAttribute("download"))return;const i=new URL(t.href,location.href);if(i.origin!==location.origin)return;e.preventDefault();const n=ke.prefix;i.pathname===n||i.pathname.startsWith(`${n}/`)?St.goPath(i.pathname):ke.leave(`${i.pathname}${i.search}`)}}customElements.get("eatfresh-app")||customElements.define("eatfresh-app",Ci);
