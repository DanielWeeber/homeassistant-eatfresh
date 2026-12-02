function e(e,t,i,n){var s,a=arguments.length,o=a<3?t:null===n?n=Object.getOwnPropertyDescriptor(t,i):n;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)o=Reflect.decorate(e,t,i,n);else for(var r=e.length-1;r>=0;r--)(s=e[r])&&(o=(a<3?s(o):a>3?s(t,i,o):s(t,i))||o);return a>3&&o&&Object.defineProperty(t,i,o),o}"function"==typeof SuppressedError&&SuppressedError;const t=globalThis,i=t.ShadowRoot&&(void 0===t.ShadyCSS||t.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,n=Symbol(),s=new WeakMap;let a=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(i&&void 0===e){const i=void 0!==t&&1===t.length;i&&(e=s.get(t)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&s.set(t,e))}return e}toString(){return this.cssText}};const o=(e,...t)=>{const i=1===e.length?e[0]:t.reduce((t,i,n)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[n+1],e[0]);return new a(i,e,n)},r=i?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const i of e.cssRules)t+=i.cssText;return(e=>new a("string"==typeof e?e:e+"",void 0,n))(t)})(e):e,{is:l,defineProperty:c,getOwnPropertyDescriptor:d,getOwnPropertyNames:h,getOwnPropertySymbols:p,getPrototypeOf:u}=Object,f=globalThis,g=f.trustedTypes,m=g?g.emptyScript:"",_=f.reactiveElementPolyfillSupport,b=(e,t)=>e,v={toAttribute(e,t){switch(t){case Boolean:e=e?m:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let i=e;switch(t){case Boolean:i=null!==e;break;case Number:i=null===e?null:Number(e);break;case Object:case Array:try{i=JSON.parse(e)}catch(e){i=null}}return i}},k=(e,t)=>!l(e,t),y={attribute:!0,type:String,converter:v,reflect:!1,useDefault:!1,hasChanged:k};Symbol.metadata??=Symbol("metadata"),f.litPropertyMetadata??=new WeakMap;let w=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=y){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const i=Symbol(),n=this.getPropertyDescriptor(e,i,t);void 0!==n&&c(this.prototype,e,n)}}static getPropertyDescriptor(e,t,i){const{get:n,set:s}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:n,set(t){const a=n?.call(this);s?.call(this,t),this.requestUpdate(e,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??y}static _$Ei(){if(this.hasOwnProperty(b("elementProperties")))return;const e=u(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(b("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(b("properties"))){const e=this.properties,t=[...h(e),...p(e)];for(const i of t)this.createProperty(i,e[i])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,i]of t)this.elementProperties.set(e,i)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const i=this._$Eu(e,t);void 0!==i&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const i=new Set(e.flat(1/0).reverse());for(const e of i)t.unshift(r(e))}else void 0!==e&&t.push(r(e));return t}static _$Eu(e,t){const i=t.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((e,n)=>{if(i)e.adoptedStyleSheets=n.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const i of n){const n=document.createElement("style"),s=t.litNonce;void 0!==s&&n.setAttribute("nonce",s),n.textContent=i.cssText,e.appendChild(n)}})(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){const i=this.constructor.elementProperties.get(e),n=this.constructor._$Eu(e,i);if(void 0!==n&&!0===i.reflect){const s=(void 0!==i.converter?.toAttribute?i.converter:v).toAttribute(t,i.type);this._$Em=e,null==s?this.removeAttribute(n):this.setAttribute(n,s),this._$Em=null}}_$AK(e,t){const i=this.constructor,n=i._$Eh.get(e);if(void 0!==n&&this._$Em!==n){const e=i.getPropertyOptions(n),s="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:v;this._$Em=n;const a=s.fromAttribute(t,e.type);this[n]=a??this._$Ej?.get(n)??a,this._$Em=null}}requestUpdate(e,t,i,n=!1,s){if(void 0!==e){const a=this.constructor;if(!1===n&&(s=this[e]),i??=a.getPropertyOptions(e),!((i.hasChanged??k)(s,t)||i.useDefault&&i.reflect&&s===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,i))))return;this.C(e,t,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:n,wrapped:s},a){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==s||void 0!==a)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),!0===n&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,i]of e){const{wrapped:e}=i,n=this[t];!0!==e||this._$AL.has(t)||void 0===n||this.C(t,void 0,i,n)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[b("elementProperties")]=new Map,w[b("finalized")]=new Map,_?.({ReactiveElement:w}),(f.reactiveElementVersions??=[]).push("2.1.2");const x=globalThis,$=e=>e,S=x.trustedTypes,z=S?S.createPolicy("lit-html",{createHTML:e=>e}):void 0,A="$lit$",P=`lit$${Math.random().toFixed(9).slice(2)}$`,E="?"+P,T=`<${E}>`,R=document,C=()=>R.createComment(""),M=e=>null===e||"object"!=typeof e&&"function"!=typeof e,D=Array.isArray,F="[ \t\n\f\r]",q=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,N=/-->/g,L=/>/g,U=RegExp(`>|${F}(?:([^\\s"'>=/]+)(${F}*=${F}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),I=/'/g,O=/"/g,W=/^(?:script|style|textarea|title)$/i,B=e=>(t,...i)=>({_$litType$:e,strings:t,values:i}),j=B(1),H=B(2),K=Symbol.for("lit-noChange"),Z=Symbol.for("lit-nothing"),V=new WeakMap,G=R.createTreeWalker(R,129);function Y(e,t){if(!D(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==z?z.createHTML(t):t}class J{constructor({strings:e,_$litType$:t},i){let n;this.parts=[];let s=0,a=0;const o=e.length-1,r=this.parts,[l,c]=((e,t)=>{const i=e.length-1,n=[];let s,a=2===t?"<svg>":3===t?"<math>":"",o=q;for(let t=0;t<i;t++){const i=e[t];let r,l,c=-1,d=0;for(;d<i.length&&(o.lastIndex=d,l=o.exec(i),null!==l);)d=o.lastIndex,o===q?"!--"===l[1]?o=N:void 0!==l[1]?o=L:void 0!==l[2]?(W.test(l[2])&&(s=RegExp("</"+l[2],"g")),o=U):void 0!==l[3]&&(o=U):o===U?">"===l[0]?(o=s??q,c=-1):void 0===l[1]?c=-2:(c=o.lastIndex-l[2].length,r=l[1],o=void 0===l[3]?U:'"'===l[3]?O:I):o===O||o===I?o=U:o===N||o===L?o=q:(o=U,s=void 0);const h=o===U&&e[t+1].startsWith("/>")?" ":"";a+=o===q?i+T:c>=0?(n.push(r),i.slice(0,c)+A+i.slice(c)+P+h):i+P+(-2===c?t:h)}return[Y(e,a+(e[i]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),n]})(e,t);if(this.el=J.createElement(l,i),G.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(n=G.nextNode())&&r.length<o;){if(1===n.nodeType){if(n.hasAttributes())for(const e of n.getAttributeNames())if(e.endsWith(A)){const t=c[a++],i=n.getAttribute(e).split(P),o=/([.?@])?(.*)/.exec(t);r.push({type:1,index:s,name:o[2],strings:i,ctor:"."===o[1]?ie:"?"===o[1]?ne:"@"===o[1]?se:te}),n.removeAttribute(e)}else e.startsWith(P)&&(r.push({type:6,index:s}),n.removeAttribute(e));if(W.test(n.tagName)){const e=n.textContent.split(P),t=e.length-1;if(t>0){n.textContent=S?S.emptyScript:"";for(let i=0;i<t;i++)n.append(e[i],C()),G.nextNode(),r.push({type:2,index:++s});n.append(e[t],C())}}}else if(8===n.nodeType)if(n.data===E)r.push({type:2,index:s});else{let e=-1;for(;-1!==(e=n.data.indexOf(P,e+1));)r.push({type:7,index:s}),e+=P.length-1}s++}}static createElement(e,t){const i=R.createElement("template");return i.innerHTML=e,i}}function Q(e,t,i=e,n){if(t===K)return t;let s=void 0!==n?i._$Co?.[n]:i._$Cl;const a=M(t)?void 0:t._$litDirective$;return s?.constructor!==a&&(s?._$AO?.(!1),void 0===a?s=void 0:(s=new a(e),s._$AT(e,i,n)),void 0!==n?(i._$Co??=[])[n]=s:i._$Cl=s),void 0!==s&&(t=Q(e,s._$AS(e,t.values),s,n)),t}class X{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:i}=this._$AD,n=(e?.creationScope??R).importNode(t,!0);G.currentNode=n;let s=G.nextNode(),a=0,o=0,r=i[0];for(;void 0!==r;){if(a===r.index){let t;2===r.type?t=new ee(s,s.nextSibling,this,e):1===r.type?t=new r.ctor(s,r.name,r.strings,this,e):6===r.type&&(t=new ae(s,this,e)),this._$AV.push(t),r=i[++o]}a!==r?.index&&(s=G.nextNode(),a++)}return G.currentNode=R,n}p(e){let t=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}}class ee{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,n){this.type=2,this._$AH=Z,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Q(this,e,t),M(e)?e===Z||null==e||""===e?(this._$AH!==Z&&this._$AR(),this._$AH=Z):e!==this._$AH&&e!==K&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>D(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==Z&&M(this._$AH)?this._$AA.nextSibling.data=e:this.T(R.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:i}=e,n="number"==typeof i?this._$AC(e):(void 0===i.el&&(i.el=J.createElement(Y(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===n)this._$AH.p(t);else{const e=new X(n,this),i=e.u(this.options);e.p(t),this.T(i),this._$AH=e}}_$AC(e){let t=V.get(e.strings);return void 0===t&&V.set(e.strings,t=new J(e)),t}k(e){D(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let i,n=0;for(const s of e)n===t.length?t.push(i=new ee(this.O(C()),this.O(C()),this,this.options)):i=t[n],i._$AI(s),n++;n<t.length&&(this._$AR(i&&i._$AB.nextSibling,n),t.length=n)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=$(e).nextSibling;$(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}}class te{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,n,s){this.type=1,this._$AH=Z,this._$AN=void 0,this.element=e,this.name=t,this._$AM=n,this.options=s,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=Z}_$AI(e,t=this,i,n){const s=this.strings;let a=!1;if(void 0===s)e=Q(this,e,t,0),a=!M(e)||e!==this._$AH&&e!==K,a&&(this._$AH=e);else{const n=e;let o,r;for(e=s[0],o=0;o<s.length-1;o++)r=Q(this,n[i+o],t,o),r===K&&(r=this._$AH[o]),a||=!M(r)||r!==this._$AH[o],r===Z?e=Z:e!==Z&&(e+=(r??"")+s[o+1]),this._$AH[o]=r}a&&!n&&this.j(e)}j(e){e===Z?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class ie extends te{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===Z?void 0:e}}class ne extends te{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==Z)}}class se extends te{constructor(e,t,i,n,s){super(e,t,i,n,s),this.type=5}_$AI(e,t=this){if((e=Q(this,e,t,0)??Z)===K)return;const i=this._$AH,n=e===Z&&i!==Z||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,s=e!==Z&&(i===Z||n);n&&this.element.removeEventListener(this.name,this,i),s&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class ae{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){Q(this,e)}}const oe={I:ee},re=x.litHtmlPolyfillSupport;re?.(J,ee),(x.litHtmlVersions??=[]).push("3.3.3");const le=globalThis;let ce=class extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,i)=>{const n=i?.renderBefore??t;let s=n._$litPart$;if(void 0===s){const e=i?.renderBefore??null;n._$litPart$=s=new ee(t.insertBefore(C(),e),e,void 0,i??{})}return s._$AI(e),s})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return K}};ce._$litElement$=!0,ce.finalized=!0,le.litElementHydrateSupport?.({LitElement:ce});const de=le.litElementPolyfillSupport;de?.({LitElement:ce}),(le.litElementVersions??=[]).push("4.2.2");const he=2,pe=e=>(...t)=>({_$litDirective$:e,values:t});let ue=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};const{I:fe}=oe,ge=e=>e,me=()=>document.createComment(""),_e=(e,t,i)=>{const n=e._$AA.parentNode,s=void 0===t?e._$AB:t._$AA;if(void 0===i){const t=n.insertBefore(me(),s),a=n.insertBefore(me(),s);i=new fe(t,a,e,e.options)}else{const t=i._$AB.nextSibling,a=i._$AM,o=a!==e;if(o){let t;i._$AQ?.(e),i._$AM=e,void 0!==i._$AP&&(t=e._$AU)!==a._$AU&&i._$AP(t)}if(t!==s||o){let e=i._$AA;for(;e!==t;){const t=ge(e).nextSibling;ge(n).insertBefore(e,s),e=t}}}return i},be=(e,t,i=e)=>(e._$AI(t,i),e),ve={},ke=(e,t=ve)=>e._$AH=t,ye=e=>{e._$AR(),e._$AA.remove()},we=pe(class extends ue{constructor(){super(...arguments),this.key=Z}render(e,t){return this.key=e,t}update(e,[t,i]){return t!==this.key&&(ke(e),this.key=t),i}}),xe={attribute:!0,type:String,converter:v,reflect:!1,hasChanged:k},$e=(e=xe,t,i)=>{const{kind:n,metadata:s}=i;let a=globalThis.litPropertyMetadata.get(s);if(void 0===a&&globalThis.litPropertyMetadata.set(s,a=new Map),"setter"===n&&((e=Object.create(e)).wrapped=!0),a.set(i.name,e),"accessor"===n){const{name:n}=i;return{set(i){const s=t.get.call(this);t.set.call(this,i),this.requestUpdate(n,s,e,!0,i)},init(t){return void 0!==t&&this.C(n,void 0,e,t),t}}}if("setter"===n){const{name:n}=i;return function(i){const s=this[n];t.call(this,i),this.requestUpdate(n,s,e,!0,i)}}throw Error("Unsupported decorator location: "+n)};function Se(e){return(t,i)=>"object"==typeof i?$e(e,t,i):((e,t,i)=>{const n=t.hasOwnProperty(i);return t.constructor.createProperty(i,e),n?Object.getOwnPropertyDescriptor(t,i):void 0})(e,t,i)}function ze(e){return Se({...e,state:!0,attribute:!1})}function Ae(e,t){return(t,i,n)=>((e,t,i)=>(i.configurable=!0,i.enumerable=!0,Reflect.decorate&&"object"!=typeof t&&Object.defineProperty(e,t,i),i))(t,i,{get(){return(t=>t.renderRoot?.querySelector(e)??null)(this)}})}const Pe=new class{constructor(){this.host=null,this.scroller=null,this.hass=null,this.prefix="/eatfresh"}get zone(){return this.hass?.config?.time_zone}scrollY(){return this.scroller?.scrollTop??0}scrollTo(e){this.scroller?.scrollTo(0,e)}lockScroll(e){this.scroller&&(this.scroller.style.overflowY=e?"hidden":"")}toggleMenu(){this.host?.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}leave(e){history.pushState(null,"",e),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}},Ee={menu:H`<path d="M3 7h18M3 12h18M3 17h18"/>`,search:H`<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>`,plus:H`<path d="M12 4.5v15M4.5 12h15"/>`,minus:H`<path d="M4.5 12h15"/>`,x:H`<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>`,check:H`<path d="M4.5 12.5l5 5L19.5 7"/>`,back:H`<path d="M15 4.5 7.5 12l7.5 7.5"/>`,right:H`<path d="M9 4.5l7.5 7.5L9 19.5"/>`,arrow:H`<path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5"/>`,heart:H`<path d="M12 20.5 3.5 12a5 5 0 0 1 0-7 5 5 0 0 1 7 0L12 6.5 13.5 5a5 5 0 0 1 7 0 5 5 0 0 1 0 7z"/>`,home:H`<path d="M4 20.5v-10l8-6.5 8 6.5v10z"/><path d="M10 20.5V14h4v6.5"/>`,calendar:H`<path d="M3.5 5.5h17v15h-17zM3.5 10.5h17M8 3v5M16 3v5"/>`,cards:H`<path d="M3.5 9h17v11.5h-17z"/><path d="M6 9V5h7v4M7.5 13.5h9M7.5 17h5"/>`,basket:H`<path d="M3.5 9.5h17l-2 11h-13z"/><path d="M8.5 9.5 11 3.5M15.5 9.5 13 3.5"/>`,more:H`<path d="M4 10.5h3v3H4zM10.5 10.5h3v3h-3zM17 10.5h3v3h-3z" fill="currentColor" stroke="none"/>`,kebab:H`<path d="M10.5 4h3v3h-3zM10.5 10.5h3v3h-3zM10.5 17h3v3h-3z" fill="currentColor" stroke="none"/>`,list:H`<path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12"/><path d="M3.5 5h3v3h-3zM3.5 10.5h3v3h-3zM3.5 16h3v3h-3z" fill="currentColor" stroke="none"/>`,aisle:H`<path d="M3.5 20.5v-17h17v17"/><path d="M3.5 9h17M3.5 14.5h17"/>`,note:H`<path d="M4.5 19.5l1-4.5L16 4.5l3.5 3.5L9 18.5z"/><path d="M13.5 7l3.5 3.5"/>`,trash:H`<path d="M4 7h16M9.5 7V4h5v3M6 7l1 13.5h10L18 7"/>`,move:H`<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>`,refresh:H`<path d="M20 4.5V10h-5.5M4 19.5V14h5.5"/><path d="M5 10a7.5 7.5 0 0 1 12.5-3l2.5 3M19 14a7.5 7.5 0 0 1-12.5 3L4 14"/>`,external:H`<path d="M13.5 4.5h6v6M19.5 4.5 10.5 13.5M17.5 14v5.5h-13v-13H10"/>`,link:H`<path d="M10.5 13.5l3-3"/><path d="M9 10.5 6 13.5a3.2 3.2 0 0 0 4.5 4.5l3-3M15 13.5l3-3A3.2 3.2 0 0 0 13.5 6l-3 3"/>`,tag:H`<path d="M3.5 3.5h8l9 9-8 8-9-9z"/><path d="M7.5 6.5h2v2h-2z" fill="currentColor"/>`,up:H`<path d="M4.5 15 12 7.5l7.5 7.5"/>`,down:H`<path d="M4.5 9l7.5 7.5L19.5 9"/>`,photo:H`<path d="M3.5 5.5h17v13h-17z"/><path d="M3.5 16l5-5 4 4 3-3 5 5"/><path d="M15 8h2.5v2.5H15z" fill="currentColor" stroke="none"/>`,hide:H`<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><path d="M9 12a3 3 0 0 0 6 0 3 3 0 0 0-6 0M4.5 19.5l15-15"/>`},Te=(e,t="")=>j`<svg class="ic ${t}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${Ee[e]}</svg>`,Re=o`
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
`,Ce=o`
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
`,Me=o`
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
    
    padding-bottom: calc(var(--ef-nav-h, 0px) + var(--ef-bar-h, 0px) + var(--ef-toast-room, 0px) + 48px);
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
`,De={de:{app_name:"EatFresh",nav_label:"Bereiche",nav_start:"Start",nav_week:"Woche",nav_recipes:"Rezepte",nav_shopping:"Einkauf",menu:"Menü",close:"Schließen",back:"Zurück",undo:"Rückgängig",retry:"Nochmal",update_note:"EatFresh wurde aktualisiert.",update_reload:"Neu laden",cancel:"Abbrechen",save:"Speichern",saving:"Speichert …",loading:"Lädt …",today:"Heute",today_lc:"heute",tomorrow_lc:"morgen",cookbook:"Kochbuch",minutes:"{n} Min.",hours:"{h} Std.",hours_minutes:"{h} Std. {m} Min.",servings_one:"{n} Portion",servings_other:"{n} Portionen",servings_label:"Portionen",servings_less:"Eine Portion weniger",servings_more:"Eine Portion mehr",servings_unit:"Port.",err_store:"Rezepte, Wochenplan und Einkaufsliste sind gerade nicht erreichbar.",err_auth:"EatFresh ist abgemeldet. Melde es in den Einstellungen von Home Assistant neu an.",err_source:"Die Rezeptseite antwortet gerade nicht.",err_blocked:"Die Rezeptseite lässt gerade keine Abrufe zu. Versuch es später noch einmal.",err_not_found:"Das gibt es nicht mehr.",err_offline:"Home Assistant ist gerade nicht erreichbar.",err_old_core:"Dafür muss Home Assistant einmal neu starten.",err_not_loaded:"EatFresh ist in Home Assistant noch nicht bereit.",err_unknown:"Das hat gerade nicht geklappt.",err_already_planned:"Das Gericht steht an dem Tag schon im Plan.",err_unscheduled_entry:"Dieses Gericht steht auch ohne Tag im Plan. Gib ihm dort erst einen Tag.",err_plan_entry_lost:"Der Eintrag ging dabei verloren. Plane das Gericht bitte neu ein.",start_word:"Heute",start_week:"Diese Woche",start_planned:"{n} von 7 geplant",start_failed:"Der Wochenplan ließ sich nicht laden.",day_is:"{day}: {what}",day_free:"{day}: frei. Gericht wählen",open_lc:"offen",today_none:"Heute ist noch nichts geplant.",pick_dish:"Gericht wählen",today_note:"Notiz für heute",pick_anyway:"Doch ein Gericht wählen",note_change:"Notiz ändern",cook_now:"Jetzt kochen",recipe_view:"Rezept ansehen",today_more_one:"Heute steht noch {n} weiteres Gericht im Plan.",today_more_other:"Heute stehen noch {n} weitere Gerichte im Plan.",list_open_one:"{n} Ding auf der Einkaufsliste",list_open_other:"{n} Dinge auf der Einkaufsliste",list_empty:"Die Einkaufsliste ist leer",list_plain:"Zur Einkaufsliste",list_missing_one:"Zutaten für {n} Gericht fehlen noch",list_missing_other:"Zutaten für {n} Gerichte fehlen noch",list_put:"Auf die Liste setzen",ideas_title:"Ideen fürs Abendessen",ideas_more:"Andere Ideen zeigen",ideas_empty:"Gerade gibt es keine Ideen. Schau später noch einmal vorbei.",ideas_failed:"Die Ideen ließen sich gerade nicht laden.",ideas_sites_down:"Neue Rezepte sind gerade nicht erreichbar. Du siehst nur Ideen aus deinem Kochbuch.",week_word:"Woche",week_choose:"Woche wählen",week_last:"Letzte",week_this:"Diese Woche",week_next:"Nächste",week_from:"ab {date}",week_count:"{n} von 7",week_days_planned:"{n} von 7 Tagen geplant",week_missing_one:"Zutaten für {n} Gericht fehlen noch auf der Einkaufsliste",week_missing_other:"Zutaten für {n} Gerichte fehlen noch auf der Einkaufsliste",week_listed:"Die Zutaten stehen auf der Einkaufsliste",week_before:"Woche davor",week_after:"Woche danach",week_failed:"Diese Woche ließ sich nicht laden.",to_list:"Zutaten auf die Einkaufsliste",dish_for:"Gericht für {day} wählen",note_for:"Notiz für {day}",note_word:"Notiz",note_edit:"Notiz ändern: {note}",entry_more:"Mehr zu {title}",loose_title:"Ohne Tag",loose_day:"Tag wählen",loose_day_for:"Tag für {title} wählen",loose_remove:"{title} aus dem Plan nehmen",loose_removed:"Aus dem Plan genommen",moved:"Verschoben auf {day}",move_failed:"Das Verschieben hat nicht geklappt.",move_lost:"Achtung: Der Eintrag ging beim Verschieben verloren. Er steht an keinem Tag mehr im Plan.",move_gone:"Das Gericht steht an dem Tag nicht mehr im Plan.",plan_again:"Neu einplanen",listed_one:"Zutaten für {n} Gericht stehen auf der Einkaufsliste",listed_other:"Zutaten für {n} Gerichte stehen auf der Einkaufsliste",listed_part_named:"Zutaten für {done} von {total} Gerichten stehen auf der Einkaufsliste. „{name}“ fehlt noch.",listed_part_one:"Zutaten für {done} von {total} Gerichten stehen auf der Einkaufsliste. {n} Gericht fehlt noch.",listed_part_other:"Zutaten für {done} von {total} Gerichten stehen auf der Einkaufsliste. {n} Gerichte fehlen noch.",listed_failed:"Die Zutaten ließen sich nicht auf die Einkaufsliste setzen.",recipe_gone:"Dieses Rezept gibt es nicht mehr.",recipe_failed:"Das Rezept ließ sich nicht laden.",to_start:"Zum Start",heart_on:"Im Kochbuch merken",heart_off:"Aus dem Kochbuch nehmen",heart_on_named:"{title} im Kochbuch merken",heart_off_named:"{title} aus dem Kochbuch nehmen",saved:"Im Kochbuch gemerkt",unsaved:"Aus dem Kochbuch genommen",save_failed:"Das Merken hat nicht geklappt.",unsave_failed:"Das Herausnehmen hat nicht geklappt.",planned_for:"Geplant für {day}",count_ingredients_one:"{n} Zutat",count_ingredients_other:"{n} Zutaten",count_steps_one:"{n} Schritt",count_steps_other:"{n} Schritte",from_cookbook:"Aus deinem Kochbuch",from_site:"Von {site}",to_source:"Zur Quelle: {site}",ingredients:"Zutaten",method:"Zubereitung",for_servings_one:"für {n} Portion",for_servings_other:"für {n} Portionen",in_recipe_one:"Im Rezept: {n} Portion",in_recipe_other:"Im Rezept: {n} Portionen",calculated:"gerechnet {n}",plan:"Einplanen",plan_named:"{title} einplanen",cook:"Kochen",listing:"Wird übertragen …",items_listed_one:"{n} Zutat steht auf der Einkaufsliste",items_listed_other:"{n} Zutaten stehen auf der Einkaufsliste",items_listed_none:"Es gab nichts Neues für die Einkaufsliste",kept_too:"Das Rezept ist jetzt im Kochbuch.",on_list_for:"Für {day} stehen die Zutaten schon auf der Einkaufsliste.",missing_one:"{n} Zutat fehlt in diesem Rezept. EatFresh hat sie sich gemerkt.",missing_other:"{n} Zutaten fehlen in diesem Rezept. EatFresh hat sie sich gemerkt.",missing_mark:"fehlt",missing_restore:"Wiederherstellen",missing_forget:"Vergessen",missing_ask:"Die gemerkten Zutaten vergessen? Das lässt sich nicht zurücknehmen.",missing_yes:"Ja, vergessen",missing_restored:"Die Zutaten stehen wieder im Rezept",missing_restored_part:"Nicht alle Zutaten ließen sich wiederherstellen.",missing_forgotten:"Die Zutaten sind vergessen",missing_restore_failed:"Das Wiederherstellen hat nicht geklappt.",missing_forget_failed:"Das Vergessen hat nicht geklappt.",servings_failed:"Die Mengen ließen sich nicht umrechnen.",cook_end:"Kochen beenden",cook_progress:"Fortschritt",cook_step:"Schritt {n} von {total}",cook_of:"von {total}",cook_ready:"Alles da?",cook_for_one:"Zutaten für {n} Portion",cook_for_other:"Zutaten für {n} Portionen",cook_go:"Los geht’s",cook_next:"Weiter",cook_done:"Fertig",cook_enjoy:"Guten Appetit!",cook_no_steps:"Zu diesem Rezept gibt es keine Schritte.",pick_sub:"Was gibt es?",search:"Suchen",search_label:"Gericht suchen",search_clear:"Suche leeren",pick_ideas:"Ideen",pick_in_cookbook:"Im Kochbuch",pick_web:"Neu im Netz",pick_web_none:"Dazu gibt es im Netz gerade nichts. Versuch es mit einer Zutat, zum Beispiel „Linsen“.",pick_web_failed:"Die Suche im Netz hat gerade nicht geklappt.",pick_no_sites:"Für die Suche im Netz ist keine Rezeptseite eingeschaltet.",pick_cookbook_empty:"Dein Kochbuch ist noch leer. Suche oben nach einem Gericht.",pick_cookbook_failed:"Das Kochbuch ließ sich nicht laden.",pick_none:"Im Kochbuch passt nichts dazu.",pick_more:"Weitere zeigen",planned:"Für {day} eingeplant",planned_kept:"Für {day} eingeplant und gemerkt",plan_failed:"Das Einplanen hat nicht geklappt.",plan_title:"Einplanen",move_title:"Verschieben",next_week:"Nächste Woche",here_now:"steht hier",planned_lc:"schon geplant",free_lc:"frei",other_date:"Anderes Datum",date_label:"Datum",move_go:"Verschieben",date_invalid:"Bitte wähle ein gültiges Datum.",date_same:"An diesem Tag steht das Gericht schon. Wähle einen anderen Tag.",entry_move:"Auf anderen Tag verschieben",entry_note:"Notiz für diesen Tag",entry_more_dish:"Noch ein Gericht für diesen Tag",entry_remove:"Aus der Woche nehmen",removed:"Aus der Woche genommen",remove_failed:"Das Herausnehmen hat nicht geklappt.",entry_servings_failed:"Die Portionen ließen sich nicht ändern.",entry_servings_listed:"Die Einkaufsliste ändert sich dadurch nicht.",note_placeholder:"Zum Beispiel: Auswärts essen",note_count:"{n} von {max}",note_delete:"Notiz löschen",note_saved:"Notiz gespeichert",note_deleted:"Notiz gelöscht",note_failed:"Die Notiz wurde nicht gespeichert.",recipes_word:"Rezepte",recipes_view:"Ansicht",tab_search:"Suche",tab_discover:"Entdecken",recipe_add:"Rezept hinzufügen",recipe_add_short:"Rezept",recipes_search:"Suchen im Kochbuch und im Netz",recipes_search_label:"Rezepte suchen",searching:"Suche läuft",cravings:"Worauf hast du Lust?",cravings_empty:"Sobald Rezepte im Kochbuch Kategorien haben, stehen sie hier.",count_recipes_one:"{n} Rezept",count_recipes_other:"{n} Rezepte",cookbook_count_one:"Kochbuch, {n} Rezept",cookbook_count_other:"Kochbuch, {n} Rezepte",all_recipes:"Alle Rezepte",shelf_all:"Alle",shelf_hidden:"Ausgeblendet",shelves_label:"Kochbuch nach Kategorie",cookbook_empty:"Dein Kochbuch ist noch leer. Das Herz an einem Rezept merkt es hier.",hidden_hint:"Ausgeblendete Rezepte stehen nicht in Ideen, Suche und Kochbuch. Das Herz holt eines zurück.",category_empty:"In dieser Kategorie steht gerade kein Rezept.",web_short:"Ab drei Buchstaben sucht EatFresh auch im Netz.",site_down_one:"{sites} antwortet gerade nicht",site_down_other:"{sites} antworten gerade nicht",site_blocked_one:"{sites} lässt gerade keine Abrufe zu",site_blocked_other:"{sites} lassen gerade keine Abrufe zu",and_word:"und",saved_tags:"Im Kochbuch gemerkt. Kategorien: {tags}.",saved_no_tags:"Im Kochbuch gemerkt. Noch ohne Kategorie.",link_placeholder:"Link zum Rezept einfügen",link_go:"Rezept holen",link_busy:"Rezept wird gelesen …",link_hint:"Von einer beliebigen Rezeptseite. EatFresh liest das Rezept und merkt es im Kochbuch.",link_empty:"Hier fehlt noch der Link. Kopiere die Adresse der Rezeptseite und füge sie ein.",link_invalid:"Das ist kein Link. Die Adresse einer Rezeptseite beginnt mit https://.",link_no_recipe:"Auf dieser Seite hat EatFresh kein Rezept gefunden.",link_keep_failed:"Das Rezept ließ sich nicht im Kochbuch speichern.",link_saved:"Im Kochbuch gespeichert. Kategorien: {tags}.",link_saved_none:"Im Kochbuch gespeichert. Noch ohne Kategorie.",link_known:"Das Rezept stand schon im Kochbuch.",link_undone:"Rückgängig gemacht. Das Rezept ist ausgeblendet.",link_undo_failed:"Das Rückgängigmachen hat nicht geklappt.",tags_title:"Kategorien",tags_own:"Eigene Kategorie",tags_own_placeholder:"Zum Beispiel: Grillen",tags_add:"Kategorie hinzufügen",tags_none:"Noch gibt es keine Kategorie. Lege unten eine eigene an.",tags_saved:"Kategorien gespeichert",tags_failed:"Die Kategorien wurden nicht gespeichert.",tags_too_many:"Ein Rezept hat höchstens {max} Kategorien.",tags_too_long:"Eine Kategorie hat höchstens {max} Zeichen.",recipe_more:"Mehr zum Rezept",menu_tags:"Kategorien ändern",menu_hide:"Ausblenden",menu_unhide:"Wieder ins Kochbuch",hidden_done:"Ausgeblendet. Es steht jetzt im Kochbuch unter „Ausgeblendet“.",hide_failed:"Das Ausblenden hat nicht geklappt.",link_sec:"Link einfügen",write_own:"Selbst schreiben",write_own_hint:"Titel, Zutaten und Schritte eintippen",menu_edit:"Ändern",edit_title:"Rezept ändern",new_title:"Neues Rezept",form_label:"Rezept",f_title:"Titel",f_intro:"Kurztext",f_intro_hint:"Ein, zwei Sätze zum Gericht. Das Feld kann leer bleiben.",f_time:"Zeit in Minuten",f_servings:"Für wie viele Portionen ist das Rezept?",f_servings_hint:"Die Zahl rechnet nichts um. Die Mengen bleiben, wie sie hier stehen.",col_amount:"Menge",col_name:"Zutat",ing_amount:"Menge der Zutat {n}",ing_name:"Zutat {n}",ing_amount_example:"200 g",ing_name_example:"Mehl",ing_add:"Zutat hinzufügen",ing_remove:"Zutat {n} herausnehmen",ing_remove_named:"{name} herausnehmen",ing_removed:"Zutat herausgenommen",ing_gone_mark:"Fehlt im Rezept",ing_gone_one:"{n} Zutat fehlt im Rezept, EatFresh hat sie sich gemerkt. Bleibt sie hier stehen, kommt sie beim Speichern zurück.",ing_gone_other:"{n} Zutaten fehlen im Rezept, EatFresh hat sie sich gemerkt. Bleiben sie hier stehen, kommen sie beim Speichern zurück.",step_label:"Schritt {n}",step_up:"Schritt {n} nach oben",step_down:"Schritt {n} nach unten",step_remove:"Schritt {n} herausnehmen",step_add:"Schritt hinzufügen",step_removed:"Schritt herausgenommen",step_moved:"Der Schritt steht jetzt an Stelle {n}.",photo_label:"Foto",photo_add:"Foto hinzufügen",photo_add_hint:"Mit der Kamera oder aus deinen Fotos",photo_change:"Anderes Foto",photo_remove:"Foto entfernen",photo_busy:"Das Foto wird vorbereitet …",photo_shown:"Foto des Rezepts",photo_bad:"Dieses Foto geht nicht. Nimm ein anderes.",photo_big:"Das Foto ist zu groß. Nimm ein anderes.",photo_slow:"Das Foto kam nicht ganz an. Versuch es noch einmal.",photo_failed:"Das Foto ließ sich nicht hochladen. Versuch es noch einmal.",photo_expired:"Das Foto lag zu lange bereit. Wähle es noch einmal.",photo_auth:"Deine Anmeldung bei Home Assistant ist abgelaufen. Lade die Seite neu und melde dich wieder an.",e_title_empty:"Das Rezept braucht einen Titel.",e_title_long:"Der Titel hat höchstens {max} Zeichen.",e_intro_long:"Der Kurztext hat höchstens {max} Zeichen.",e_time:"Die Zeit ist eine ganze Zahl von 0 bis {max}. Das Feld kann auch leer bleiben.",e_servings:"Die Portionen sind eine ganze Zahl von 1 bis {max}. Das Feld kann auch leer bleiben.",e_ing_name:"Hier fehlt der Name der Zutat.",e_ing_name_long:"Der Name einer Zutat hat höchstens {max} Zeichen.",e_ing_amount_long:"Die Menge hat höchstens {max} Zeichen.",e_ing_dup:"Diese Zutat steht schon weiter oben. Jede Zutat steht nur einmal im Rezept.",e_ing_bad:"Diese Zutat passt so nicht. Sieh sie dir noch einmal an.",e_ing_many:"Ein Rezept hat höchstens {max} Zutaten.",e_step_long:"Ein Schritt hat höchstens {max} Zeichen. Teile ihn in zwei Schritte.",e_steps_many:"Ein Rezept hat höchstens {max} Schritte.",e_several:"{n} Stellen brauchen noch etwas. Die erste: {first}",edit_saved:"Gespeichert",edit_saved_no_photo:"Gespeichert. Nur das Foto ließ sich nicht speichern.",edit_failed:"Das Speichern hat nicht geklappt.",edit_undone:"Rückgängig gemacht",edit_undone_no_photo:"Rückgängig gemacht. Nur das alte Foto ließ sich nicht zurückholen.",undo_expired:"Rückgängig geht nicht mehr.",undo_changed:"Das Rezept wurde inzwischen woanders geändert. Rückgängig geht nicht mehr.",new_saved:"Im Kochbuch gespeichert",new_saved_no_photo:"Im Kochbuch gespeichert. Nur das Foto ließ sich nicht speichern.",changed_ask:"Das Rezept wurde inzwischen woanders geändert, deine Eingaben stehen noch hier.",changed_save:"Trotzdem speichern",changed_reload:"Neu laden",to_recipes:"Zu den Rezepten",leave_title:"Änderungen verwerfen?",leave_sub:"Was du eingetippt hast, geht dabei verloren.",leave_stay:"Weiter bearbeiten",leave_go:"Verwerfen",draft_ask:"Du hast hier zuletzt etwas eingetippt, das noch nicht gespeichert ist.",draft_photo:"Das Foto musst du danach neu wählen.",draft_photo_again:"Wähle das Foto neu, es war nicht mehr da.",draft_restore:"Wiederherstellen",draft_discard:"Verwerfen",draft_restored:"Deine Eingaben sind wieder da.",new_known_edit:"Das Rezept war schon angelegt. Deine letzten Änderungen sind noch nicht gespeichert.",shop_word:"Einkauf",shop_open_one:"{n} offen",shop_open_other:"{n} offen",shop_add_placeholder:"Etwas hinzufügen",shop_add_label:"Etwas zur Einkaufsliste hinzufügen",shop_adding:"Wird hinzugefügt …",shop_suggest_label:"Vorschläge",shop_suggest_add:"{name} hinzufügen",shop_tabs_label:"Liste ordnen",shop_by_aisle:"Im Laden",shop_by_recipe:"Nach Rezept",shop_without_recipe:"Ohne Rezept",shop_comes_picnic:"Kommt mit Picnic",shop_for_picnic_one:"{n} Ding für Picnic",shop_for_picnic_other:"{n} Dinge für Picnic",shop_for_picnic_long_one:"{n} Ding ist für Picnic vorgemerkt.",shop_for_picnic_long_other:"{n} Dinge sind für Picnic vorgemerkt.",shop_to_picnic:"An Picnic geben",shop_to_picnic_n_one:"{n} Ding an Picnic geben",shop_to_picnic_n_other:"{n} Dinge an Picnic geben",shop_picnic_none:"Für Picnic ist nichts vorgemerkt.",shop_picnic_open:"Zu Picnic",shop_buyer_label:"Wer kauft für {name} ein",shop_buyer_self:"Selbst",shop_buyer_picnic:"Picnic",shop_also_for:"auch für {names}",shop_for_dishes:"für {names}",shop_things_one:"{n} Ding",shop_things_other:"{n} Dinge",shop_more_about:"Mehr zu {name}",shop_cart:"Im Picnic-Warenkorb",shop_cart_undo:"{name} wieder aus dem Picnic-Warenkorb nehmen",shop_cart_undone:"„{name}“ ist wieder aus dem Picnic-Warenkorb genommen.",shop_cart_undo_failed:"Das ließ sich nicht aus dem Picnic-Warenkorb nehmen.",shop_maybe_short:"Vielleicht im Picnic-Warenkorb",shop_maybe:"Vielleicht im Warenkorb: Picnic hat nicht eindeutig geantwortet. Sieh in der Picnic-App nach und nimm es bei Bedarf dort heraus.",shop_not_in_cart:"Ist nicht im Warenkorb",shop_not_in_cart_for:"{name} ist nicht im Warenkorb",shop_not_in_cart_done:"„{name}“ ist wieder auf der Liste und kann noch einmal in den Warenkorb.",shop_cart_hint:"Schon im Warenkorb: {qty}",shop_done_fold:"Erledigt ({n})",shop_done_hint_one:"Antippen setzt es zurück auf die Liste. Erledigtes steht {n} Tag hier.",shop_done_hint_other:"Antippen setzt es zurück auf die Liste. Erledigtes steht {n} Tage hier.",shop_back_on_list:"{name} zurück auf die Liste",shop_all_done:"Alles erledigt.",shop_empty_hint:"Was du hier eintippst oder aus der Woche überträgst, steht dann auf der Liste.",shop_to_week:"Zur Woche",shop_reload:"Neu laden",shop_pull:"Zum Neuladen loslassen",shop_failed:"Die Einkaufsliste ließ sich nicht laden.",shop_store_down:"Die Einkaufsliste ist gerade nicht erreichbar.",shop_reload_failed:"Die Einkaufsliste ließ sich gerade nicht neu laden. Was hier steht, kann veraltet sein.",shop_checked:"„{name}“ abgehakt.",shop_check_failed:"„{name}“ ließ sich nicht abhaken.",shop_unchecked:"„{name}“ steht wieder auf der Liste.",shop_uncheck_failed:"„{name}“ ließ sich nicht zurück auf die Liste setzen.",shop_added:"Neu auf der Liste: {name}",shop_added_amount:"Neu auf der Liste: {name}, {amount}",shop_merged:"{name}: {amount} dazu, jetzt {total}",shop_set:"{name}: jetzt {total}",shop_set_none:"{name}: jetzt ohne Menge",shop_exists:"{name} steht schon auf der Liste",shop_add_failed:"Das ließ sich nicht hinzufügen.",shop_invalid_add:"Schreib einen Namen mit höchstens 120 Zeichen, zum Beispiel „Milch 2 l“.",shop_amount_label:"Menge",shop_amount_hint:"Zum Beispiel 2 l, 500 g oder 3. Leer heißt: ohne Menge.",shop_amount_same:"Die Menge war schon so.",shop_invalid_amount:"Die Menge hat höchstens 60 Zeichen.",shop_entry_changed:"Der Eintrag wurde inzwischen geändert. Jetzt steht dort: {current}.",shop_entry_changed_none:"Der Eintrag wurde inzwischen geändert. Jetzt steht dort keine Menge.",shop_update_failed:"Die Menge ließ sich nicht ändern.",shop_department:"Gang ändern",shop_department_title:"Gang",shop_department_now:"„{name}“ steht jetzt unter {dept}.",shop_department_failed:"Der Gang ließ sich nicht ändern.",shop_remove:"Von der Liste nehmen",shop_removed:"„{name}“ ist von der Liste.",shop_remove_failed:"„{name}“ ließ sich nicht von der Liste nehmen.",shop_undo_failed:"Rückgängig hat nicht geklappt.",shop_buyer_failed:"Die Wahl ließ sich nicht speichern.",shop_no_amount:"ohne Menge",err_not_on_list:"Der Eintrag steht nicht mehr auf der Einkaufsliste.",err_item_gone:"Den Artikel gibt es nicht mehr. Füge ihn neu hinzu.",err_not_done:"Der Eintrag steht nicht mehr unter „Erledigt“.",err_unknown_department:"Diesen Gang gibt es nicht mehr.",err_undo_expired:"Rückgängig geht nicht mehr.",err_picnic_unavailable:"Picnic ist gerade nicht erreichbar. Bitte in Home Assistant die Picnic-Integration prüfen.",picnic_word:"Picnic",picnic_back:"Einkaufsliste",picnic_products_one:"{n} Produkt",picnic_products_other:"{n} Produkte",picnic_about:"etwa {sum}",picnic_unpriced_one:"{n} ohne Preis",picnic_unpriced_other:"{n} ohne Preis",picnic_none_chosen:"Nichts ausgewählt",picnic_none_hint:"Hake an, was in den Picnic-Warenkorb soll.",picnic_missing_one:"Noch {n} ohne Produkt",picnic_missing_other:"Noch {n} ohne Produkt",picnic_for:"Für Picnic",picnic_self_fold:"Kaufst du selbst ({n})",picnic_never_fold:"Nie bei Picnic ({n})",picnic_maybe_head:"Vielleicht im Warenkorb",picnic_empty_title:"Für Picnic ist nichts vorgemerkt",picnic_empty_hint:"In der Einkaufsliste wählst du unter „Nach Rezept“, was Picnic bringen soll.",picnic_to_list:"Zur Einkaufsliste",picnic_never_order:"EatFresh bestellt nie. Du prüfst den Warenkorb und bestellst selbst in der Picnic-App.",picnic_cart_label:"Was in den Warenkorb geht",picnic_send:"In den Picnic-Warenkorb",picnic_send_short:"In den Warenkorb",picnic_sending:"Legt in den Warenkorb …",picnic_sending_progress:"{done} von {total} Einträgen",picnic_take:"In den Warenkorb legen: {name}",picnic_choose:"Produkt wählen",picnic_choose_for:"Produkt für {name} wählen",picnic_change_for:"Produkt für {name} ändern",picnic_qty:"Stückzahl: {name}",picnic_less:"Ein Stück weniger",picnic_more:"Ein Stück mehr",picnic_small_less:"Eine kleine Packung weniger",picnic_small_more:"Eine kleine Packung mehr",picnic_each:"je {price}",picnic_no_price:"ohne Preis",picnic_small_tag:"Kleinere Packung",picnic_small_change_for:"Kleinere Packung für {name} ändern",picnic_rest:"Für den Rest (etwa {rest}) reicht eine kleinere Packung.",picnic_rest_choose:"Wählen",picnic_rest_choose_for:"Kleinere Packung für {name} wählen",picnic_row_failed:"Hat nicht geklappt: {message}",picnic_take_back:"Wieder aufnehmen",picnic_take_back_for:"{name} wieder aufnehmen",picnic_not_set_up_title:"Picnic ist nicht eingerichtet",picnic_not_set_up_hint:"Richte in Home Assistant die Picnic-Integration ein. Danach legst du hier Produkte in den Picnic-Warenkorb.",picnic_off_title:"Picnic läuft gerade nicht",picnic_off_hint:"Die Liste kannst du ansehen. In den Warenkorb legen geht erst wieder, wenn Picnic läuft.",picnic_no_search:"Die Produktsuche von Picnic ist gerade nicht verfügbar. Gemerkte Produkte kannst du trotzdem in den Warenkorb legen.",picnic_result_label:"Ergebnis",picnic_done_one:"{n} Produkt liegt im Picnic-Warenkorb",picnic_done_other:"{n} Produkte liegen im Picnic-Warenkorb",picnic_done_hint:"Bestellen kannst du nur in der Picnic-App.",picnic_undo_all:"Alles rückgängig",picnic_undoing:"Nimmt heraus …",picnic_undo_all_done:"Wieder aus dem Picnic-Warenkorb genommen.",picnic_undo_part_one:"{n} von {total} Einträgen ist wieder aus dem Warenkorb.",picnic_undo_part_other:"{n} von {total} Einträgen sind wieder aus dem Warenkorb.",picnic_undo_none:"Nichts ist aus dem Warenkorb genommen.",picnic_undo_untried_one:"{n} Eintrag wurde nicht versucht: EatFresh hat beim Fehler davor aufgehört.",picnic_undo_untried_other:"{n} Einträge wurden nicht versucht: EatFresh hat beim Fehler davor aufgehört.",picnic_send_failed:"Das hat nicht geklappt.",picnic_failed_title:"Nichts ist im Picnic-Warenkorb gelandet.",picnic_unclear_title:"Unklar, ob etwas im Picnic-Warenkorb liegt.",picnic_unclear_hint:"Schau in der Einkaufsliste nach.",picnic_partial_lead:"Nicht alles kam in den Picnic-Warenkorb.",picnic_partial_lead_maybe:"Nicht bei allem ist sicher, ob es im Picnic-Warenkorb liegt.",picnic_partial_head_one:"{n} von {total} Einträgen liegt ganz im Picnic-Warenkorb.",picnic_partial_head_other:"{n} von {total} Einträgen liegen ganz im Picnic-Warenkorb.",picnic_partial_rest_one:"Bei {n} Eintrag hat es nicht geklappt. Er ist unten markiert und bleibt angehakt, du kannst es noch einmal versuchen.",picnic_partial_rest_other:"Bei {n} Einträgen hat es nicht geklappt. Sie sind unten markiert und bleiben angehakt, du kannst es noch einmal versuchen.",picnic_stopped:"EatFresh hat beim ersten Fehler aufgehört und die übrigen Produkte nicht versucht.",picnic_maybe_one:"Bei {n} Produkt ist unklar, ob es im Warenkorb liegt: Picnic hat nicht rechtzeitig oder nicht eindeutig geantwortet. Sieh in der Picnic-App nach. EatFresh legt es nicht von selbst noch einmal hinein und nimmt es nicht heraus.",picnic_maybe_other:"Bei {n} Produkten ist unklar, ob sie im Warenkorb liegen: Picnic hat nicht rechtzeitig oder nicht eindeutig geantwortet. Sieh in der Picnic-App nach. EatFresh legt sie nicht von selbst noch einmal hinein und nimmt sie nicht heraus.",picnic_small_missing_one:"Bei {n} Eintrag kam nur das Hauptprodukt hinein, die kleinere Packung fehlt.",picnic_small_missing_other:"Bei {n} Einträgen kam nur das Hauptprodukt hinein, die kleinere Packung fehlt.",picnic_product_title:"Produkt für {name}",picnic_product_sub:"für {amount}",picnic_product_sub_count:"{n} auf der Liste",picnic_small_title:"Kleinere Packung für {name}",picnic_small_sub:"für den Rest von etwa {rest}",picnic_small_rest:"für etwa {rest}",picnic_remembered:"Gemerkt",picnic_forget:"Vergessen",picnic_forget_for:"Produkt für {name} vergessen",picnic_search_label:"Bei Picnic suchen",picnic_search:"Suchen",picnic_searching:"Sucht …",picnic_search_hint:"Tippe auf „Suchen“. EatFresh merkt sich deine Wahl für das nächste Mal.",picnic_small_hint:"Gesucht wird eine Packung für den Rest von etwa {rest}. Tippe auf „Suchen“.",picnic_search_none:"Bei Picnic nichts gefunden. Versuch es mit einem anderen Wort.",picnic_search_failed:"Die Suche bei Picnic hat nicht geklappt.",picnic_hits_label:"Treffer",picnic_fits_rest:"reicht für den Rest",picnic_small_search:"Kleinere Packung suchen",picnic_small_remove:"Entfernen",picnic_small_remove_for:"Kleinere Packung für {name} entfernen",picnic_never:"Nie bei Picnic kaufen",picnic_mapped:"Für „{name}“ gemerkt. Das gilt auch beim nächsten Mal.",picnic_map_failed:"Das Produkt ließ sich nicht merken.",picnic_forgot:"Produkt für „{name}“ vergessen.",picnic_forget_failed:"Vergessen hat nicht geklappt.",picnic_skipped:"„{name}“ kommt nie mehr in den Picnic-Warenkorb.",picnic_unskipped:"„{name}“ ist wieder dabei.",picnic_skip_failed:"Das hat nicht geklappt.",picnic_amount_failed:"Die Stückzahl ließ sich nicht merken.",picnic_small_mapped:"Für „{name}“ als kleinere Packung gemerkt.",picnic_small_removed:"Kleinere Packung für „{name}“ entfernt.",picnic_small_failed:"Die kleinere Packung ließ sich nicht merken.",picnic_small_remove_failed:"Die kleinere Packung ließ sich nicht entfernen.",picnic_confirm_title:"In den Picnic-Warenkorb legen?",picnic_confirm_products:"Produkte",picnic_confirm_unpriced:"davon ohne Preis",picnic_confirm_sum:"Summe",picnic_confirm_go:"In den Warenkorb legen",picnic_code_not_set_up:"Die Picnic-Integration ist in Home Assistant nicht eingerichtet.",picnic_code_not_loaded:"Die Picnic-Integration ist eingerichtet, läuft aber nicht. Prüfe sie in Home Assistant unter Einstellungen, Geräte & Dienste.",picnic_code_unknown_form:"Die Picnic-Integration hat sich geändert. Mit dieser Version kann EatFresh nichts in den Picnic-Warenkorb legen.",picnic_code_no_search:"Diese Version der Picnic-Integration bietet keine Produktsuche.",picnic_code_no_remove:"Herausnehmen geht hier nicht. Nimm es in der Picnic-App aus dem Warenkorb.",picnic_code_auth:"Picnic hat die Anmeldung abgelehnt. Melde dich in Home Assistant bei der Picnic-Integration neu an.",picnic_code_timeout:"Picnic hat nicht rechtzeitig geantwortet. Versuch es gleich noch einmal.",picnic_code_error:"Picnic hat einen Fehler gemeldet.",picnic_code_nothing_to_undo:"Für diesen Eintrag gibt es nichts rückgängig zu machen.",picnic_code_busy:"Gerade werden schon Produkte in den Picnic-Warenkorb gelegt. Warte einen Moment.",picnic_code_twice:"Der Eintrag war doppelt dabei.",picnic_code_not_on_list:"Der Eintrag steht nicht mehr auf der Einkaufsliste.",picnic_code_already_sent:"Der Eintrag liegt schon im Picnic-Warenkorb.",picnic_code_maybe_sent:"Picnic hat nicht eindeutig geantwortet. Vielleicht liegt es trotzdem im Warenkorb. Sieh in der Picnic-App nach.",picnic_code_not_added:"Picnic hat das Produkt nicht in den Warenkorb gelegt, zum Beispiel weil es gerade nicht lieferbar ist. EatFresh hat aufgehört.",picnic_code_not_tried:"Nicht versucht: EatFresh hat beim Fehler davor aufgehört.",picnic_code_search_running:"Es läuft schon eine Suche bei Picnic. Warte, bis sie fertig ist.",picnic_code_call_running:"Picnic ist noch mit dem Aufruf davor beschäftigt. Versuch es später noch einmal. Hilft das nicht, Home Assistant neu starten.",picnic_code_cart_unreadable:"EatFresh konnte den Picnic-Warenkorb nicht lesen und hat nichts geändert. Versuch es später noch einmal.",picnic_code_cart_changed:"Im Picnic-Warenkorb liegen weniger Stücke davon, als EatFresh hineingelegt hat. EatFresh hat nichts herausgenommen. Sieh in der Picnic-App nach.",picnic_code_maybe_no_undo:"Bei „Vielleicht im Warenkorb“ nimmt EatFresh nichts heraus. Sieh in der Picnic-App nach und nimm es dort heraus.",readme_sugg_plan:"In den Wochenplan",readme_sugg_save:"Zur Sammlung",readme_sugg_more:"Andere Vorschläge",readme_auto_saved:"In der Sammlung gespeichert.",readme_auto_existing:"Lag schon in der Sammlung.",readme_show_hidden:"Ausgeblendete anzeigen",readme_unhide:"Wieder einblenden",readme_miss_forget:"Aus Rezept entfernen",readme_week_to_shopping:"Zutaten der Woche auf die Einkaufsliste",readme_plan_servings_listed:"Die Woche steht schon auf der Einkaufsliste. Die Liste ändert sich dadurch nicht.",readme_move_item:"Auf anderen Tag …",readme_note_delete:"Löschen",readme_shop_dept_change:"Kategorie ändern",readme_shop_done_hint:"verschwindet nach {n} Tagen",readme_shop_uncheck:"Zurück auf die Liste",readme_shop_show_skipped:"Ausgenommene anzeigen",readme_shop_in_cart_title:"Im Warenkorb",readme_shop_pick_small:"Kleinere Packung wählen",readme_shop_small_remove:"Kleinere Packung entfernen",readme_link_open:"Rezept-Link",readme_link_title:"Rezept-Link einfügen",readme_shop_send:"In den Picnic-Warenkorb"},en:{app_name:"EatFresh",nav_label:"Sections",nav_start:"Home",nav_week:"Week",nav_recipes:"Recipes",nav_shopping:"Shopping",menu:"Menu",close:"Close",back:"Back",undo:"Undo",retry:"Try again",update_note:"EatFresh was updated.",update_reload:"Reload",cancel:"Cancel",save:"Save",saving:"Saving …",loading:"Loading …",today:"Today",today_lc:"today",tomorrow_lc:"tomorrow",cookbook:"Cookbook",minutes:"{n} min",hours:"{h} h",hours_minutes:"{h} h {m} min",servings_one:"{n} serving",servings_other:"{n} servings",servings_label:"Servings",servings_less:"One serving less",servings_more:"One serving more",servings_unit:"serv.",err_store:"Recipes, week plan and shopping list cannot be reached right now.",err_auth:"EatFresh is signed out. Sign it in again in the settings of Home Assistant.",err_source:"The recipe site does not answer right now.",err_blocked:"The recipe site allows no requests right now. Try again later.",err_not_found:"This no longer exists.",err_offline:"Home Assistant cannot be reached right now.",err_old_core:"Home Assistant has to restart once for this.",err_not_loaded:"EatFresh is not ready in Home Assistant yet.",err_unknown:"That did not work just now.",err_already_planned:"The dish is already planned for that day.",err_unscheduled_entry:"This dish is also in the plan without a day. Give it a day there first.",err_plan_entry_lost:"The entry got lost on the way. Please plan the dish again.",start_word:"Today",start_week:"This week",start_planned:"{n} of 7 planned",start_failed:"The week plan could not be loaded.",day_is:"{day}: {what}",day_free:"{day}: free. Choose a dish",open_lc:"open",today_none:"Nothing is planned for today yet.",pick_dish:"Choose a dish",today_note:"Note for today",pick_anyway:"Choose a dish after all",note_change:"Change note",cook_now:"Cook now",recipe_view:"View recipe",today_more_one:"{n} more dish is planned for today.",today_more_other:"{n} more dishes are planned for today.",list_open_one:"{n} thing on the shopping list",list_open_other:"{n} things on the shopping list",list_empty:"The shopping list is empty",list_plain:"To the shopping list",list_missing_one:"Ingredients for {n} dish are still missing",list_missing_other:"Ingredients for {n} dishes are still missing",list_put:"Put on the list",ideas_title:"Dinner ideas",ideas_more:"Show other ideas",ideas_empty:"There are no ideas right now. Look in again later.",ideas_failed:"The ideas could not be loaded just now.",ideas_sites_down:"New recipes cannot be reached right now. You only see ideas from your cookbook.",week_word:"Week",week_choose:"Choose a week",week_last:"Last",week_this:"This week",week_next:"Next",week_from:"from {date}",week_count:"{n} of 7",week_days_planned:"{n} of 7 days planned",week_missing_one:"Ingredients for {n} dish are still missing on the shopping list",week_missing_other:"Ingredients for {n} dishes are still missing on the shopping list",week_listed:"The ingredients are on the shopping list",week_before:"Week before",week_after:"Week after",week_failed:"This week could not be loaded.",to_list:"Ingredients to the shopping list",dish_for:"Choose a dish for {day}",note_for:"Note for {day}",note_word:"Note",note_edit:"Change note: {note}",entry_more:"More about {title}",loose_title:"No day",loose_day:"Choose a day",loose_day_for:"Choose a day for {title}",loose_remove:"Take {title} out of the plan",loose_removed:"Taken out of the plan",moved:"Moved to {day}",move_failed:"Moving did not work.",move_lost:"Careful: the entry got lost while moving. It is on no day of the plan any more.",move_gone:"The dish is no longer planned for that day.",plan_again:"Plan again",listed_one:"Ingredients for {n} dish are on the shopping list",listed_other:"Ingredients for {n} dishes are on the shopping list",listed_part_named:"Ingredients for {done} of {total} dishes are on the shopping list. “{name}” is still missing.",listed_part_one:"Ingredients for {done} of {total} dishes are on the shopping list. {n} dish is still missing.",listed_part_other:"Ingredients for {done} of {total} dishes are on the shopping list. {n} dishes are still missing.",listed_failed:"The ingredients could not be put on the shopping list.",recipe_gone:"This recipe no longer exists.",recipe_failed:"The recipe could not be loaded.",to_start:"To the start",heart_on:"Keep in the cookbook",heart_off:"Take out of the cookbook",heart_on_named:"Keep {title} in the cookbook",heart_off_named:"Take {title} out of the cookbook",saved:"Kept in the cookbook",unsaved:"Taken out of the cookbook",save_failed:"Keeping did not work.",unsave_failed:"Taking out did not work.",planned_for:"Planned for {day}",count_ingredients_one:"{n} ingredient",count_ingredients_other:"{n} ingredients",count_steps_one:"{n} step",count_steps_other:"{n} steps",from_cookbook:"From your cookbook",from_site:"From {site}",to_source:"To the source: {site}",ingredients:"Ingredients",method:"Method",for_servings_one:"for {n} serving",for_servings_other:"for {n} servings",in_recipe_one:"In the recipe: {n} serving",in_recipe_other:"In the recipe: {n} servings",calculated:"calculated {n}",plan:"Plan",plan_named:"Plan {title}",cook:"Cook",listing:"Sending …",items_listed_one:"{n} ingredient is on the shopping list",items_listed_other:"{n} ingredients are on the shopping list",items_listed_none:"There was nothing new for the shopping list",kept_too:"The recipe is in the cookbook now.",on_list_for:"For {day} the ingredients are on the shopping list already.",missing_one:"{n} ingredient is missing in this recipe. EatFresh remembered it.",missing_other:"{n} ingredients are missing in this recipe. EatFresh remembered them.",missing_mark:"missing",missing_restore:"Restore",missing_forget:"Forget",missing_ask:"Forget the remembered ingredients? This cannot be taken back.",missing_yes:"Yes, forget",missing_restored:"The ingredients are back in the recipe",missing_restored_part:"Not all ingredients could be restored.",missing_forgotten:"The ingredients are forgotten",missing_restore_failed:"Restoring did not work.",missing_forget_failed:"Forgetting did not work.",servings_failed:"The amounts could not be calculated.",cook_end:"Stop cooking",cook_progress:"Progress",cook_step:"Step {n} of {total}",cook_of:"of {total}",cook_ready:"Everything there?",cook_for_one:"Ingredients for {n} serving",cook_for_other:"Ingredients for {n} servings",cook_go:"Let’s go",cook_next:"Next",cook_done:"Done",cook_enjoy:"Enjoy your meal!",cook_no_steps:"This recipe has no steps.",pick_sub:"What is for dinner?",search:"Search",search_label:"Search for a dish",search_clear:"Clear search",pick_ideas:"Ideas",pick_in_cookbook:"In the cookbook",pick_web:"New on the web",pick_web_none:"The web has nothing for this right now. Try an ingredient, for example “lentils”.",pick_web_failed:"The search on the web did not work just now.",pick_no_sites:"No recipe site is switched on for the search on the web.",pick_cookbook_empty:"Your cookbook is still empty. Search for a dish above.",pick_cookbook_failed:"The cookbook could not be loaded.",pick_none:"Nothing in the cookbook fits.",pick_more:"Show more",planned:"Planned for {day}",planned_kept:"Planned for {day} and kept",plan_failed:"Planning did not work.",plan_title:"Plan",move_title:"Move",next_week:"Next week",here_now:"is here",planned_lc:"already planned",free_lc:"free",other_date:"Another date",date_label:"Date",move_go:"Move",date_invalid:"Please choose a valid date.",date_same:"The dish is on that day already. Choose another day.",entry_move:"Move to another day",entry_note:"Note for this day",entry_more_dish:"One more dish for this day",entry_remove:"Take out of the week",removed:"Taken out of the week",remove_failed:"Taking out did not work.",entry_servings_failed:"The servings could not be changed.",entry_servings_listed:"This does not change the shopping list.",note_placeholder:"For example: eating out",note_count:"{n} of {max}",note_delete:"Delete note",note_saved:"Note saved",note_deleted:"Note deleted",note_failed:"The note was not saved.",recipes_word:"Recipes",recipes_view:"View",tab_search:"Search",tab_discover:"Discover",recipe_add:"Add a recipe",recipe_add_short:"Recipe",recipes_search:"Search the cookbook and the web",recipes_search_label:"Search recipes",searching:"Searching",cravings:"What do you feel like?",cravings_empty:"Once recipes in the cookbook have categories, they stand here.",count_recipes_one:"{n} recipe",count_recipes_other:"{n} recipes",cookbook_count_one:"Cookbook, {n} recipe",cookbook_count_other:"Cookbook, {n} recipes",all_recipes:"All recipes",shelf_all:"All",shelf_hidden:"Hidden",shelves_label:"Cookbook by category",cookbook_empty:"Your cookbook is still empty. The heart on a recipe keeps it here.",hidden_hint:"Hidden recipes are not in ideas, search and cookbook. The heart brings one back.",category_empty:"There is no recipe in this category right now.",web_short:"From three letters on, EatFresh searches the web too.",site_down_one:"{sites} does not answer right now",site_down_other:"{sites} do not answer right now",site_blocked_one:"{sites} allows no requests right now",site_blocked_other:"{sites} allow no requests right now",and_word:"and",saved_tags:"Kept in the cookbook. Categories: {tags}.",saved_no_tags:"Kept in the cookbook. No category yet.",link_placeholder:"Paste the link to the recipe",link_go:"Get the recipe",link_busy:"Reading the recipe …",link_hint:"From any recipe site. EatFresh reads the recipe and keeps it in the cookbook.",link_empty:"The link is still missing. Copy the address of the recipe page and paste it here.",link_invalid:"That is not a link. The address of a recipe page starts with https://.",link_no_recipe:"EatFresh found no recipe on this page.",link_keep_failed:"The recipe could not be saved in the cookbook.",link_saved:"Saved in the cookbook. Categories: {tags}.",link_saved_none:"Saved in the cookbook. No category yet.",link_known:"The recipe was in the cookbook already.",link_undone:"Undone. The recipe is hidden.",link_undo_failed:"Undoing did not work.",tags_title:"Categories",tags_own:"Own category",tags_own_placeholder:"For example: barbecue",tags_add:"Add category",tags_none:"There is no category yet. Add one of your own below.",tags_saved:"Categories saved",tags_failed:"The categories were not saved.",tags_too_many:"A recipe has at most {max} categories.",tags_too_long:"A category has at most {max} characters.",recipe_more:"More about the recipe",menu_tags:"Change categories",menu_hide:"Hide",menu_unhide:"Back into the cookbook",hidden_done:"Hidden. It is now in the cookbook under “Hidden”.",hide_failed:"Hiding did not work.",link_sec:"Paste a link",write_own:"Write it yourself",write_own_hint:"Type the title, ingredients and steps",menu_edit:"Change",edit_title:"Change recipe",new_title:"New recipe",form_label:"Recipe",f_title:"Title",f_intro:"Short text",f_intro_hint:"A sentence or two about the dish. The field can stay empty.",f_time:"Time in minutes",f_servings:"How many servings is the recipe for?",f_servings_hint:"The number calculates nothing. The amounts stay as they are written here.",col_amount:"Amount",col_name:"Ingredient",ing_amount:"Amount of ingredient {n}",ing_name:"Ingredient {n}",ing_amount_example:"200 g",ing_name_example:"Flour",ing_add:"Add ingredient",ing_remove:"Take out ingredient {n}",ing_remove_named:"Take out {name}",ing_removed:"Ingredient taken out",ing_gone_mark:"Missing in the recipe",ing_gone_one:"{n} ingredient is missing in the recipe, EatFresh remembered it. If it stays here, saving puts it back.",ing_gone_other:"{n} ingredients are missing in the recipe, EatFresh remembered them. If they stay here, saving puts them back.",step_label:"Step {n}",step_up:"Move step {n} up",step_down:"Move step {n} down",step_remove:"Take out step {n}",step_add:"Add step",step_removed:"Step taken out",step_moved:"The step is now number {n}.",photo_label:"Photo",photo_add:"Add a photo",photo_add_hint:"With the camera or from your photos",photo_change:"Another photo",photo_remove:"Remove photo",photo_busy:"Preparing the photo …",photo_shown:"Photo of the recipe",photo_bad:"This photo does not work. Take another one.",photo_big:"The photo is too large. Take another one.",photo_slow:"The photo did not arrive completely. Try again.",photo_failed:"The photo could not be uploaded. Try again.",photo_expired:"The photo waited too long. Choose it again.",photo_auth:"Your sign-in to Home Assistant has expired. Reload the page and sign in again.",e_title_empty:"The recipe needs a title.",e_title_long:"The title has at most {max} characters.",e_intro_long:"The short text has at most {max} characters.",e_time:"The time is a whole number from 0 to {max}. The field can also stay empty.",e_servings:"The servings are a whole number from 1 to {max}. The field can also stay empty.",e_ing_name:"The name of the ingredient is missing here.",e_ing_name_long:"The name of an ingredient has at most {max} characters.",e_ing_amount_long:"The amount has at most {max} characters.",e_ing_dup:"This ingredient is already further up. Each ingredient is in the recipe only once.",e_ing_bad:"This ingredient does not fit like this. Have another look at it.",e_ing_many:"A recipe has at most {max} ingredients.",e_step_long:"A step has at most {max} characters. Split it into two steps.",e_steps_many:"A recipe has at most {max} steps.",e_several:"{n} places still need something. The first: {first}",edit_saved:"Saved",edit_saved_no_photo:"Saved. Only the photo could not be saved.",edit_failed:"Saving did not work.",edit_undone:"Undone",edit_undone_no_photo:"Undone. Only the old photo could not be brought back.",undo_expired:"Undo is no longer possible.",undo_changed:"The recipe was changed elsewhere in the meantime. Undo is no longer possible.",new_saved:"Saved in the cookbook",new_saved_no_photo:"Saved in the cookbook. Only the photo could not be saved.",changed_ask:"The recipe was changed elsewhere in the meantime, your input is still here.",changed_save:"Save anyway",changed_reload:"Reload",to_recipes:"To the recipes",leave_title:"Discard the changes?",leave_sub:"What you typed will be lost.",leave_stay:"Keep editing",leave_go:"Discard",draft_ask:"You typed something here last time that is not saved yet.",draft_photo:"You will have to choose the photo again.",draft_photo_again:"Choose the photo again, it was not kept.",draft_restore:"Restore",draft_discard:"Discard",draft_restored:"Your input is back.",new_known_edit:"The recipe had been created already. Your last changes are not saved yet.",shop_word:"Shopping",shop_open_one:"{n} open",shop_open_other:"{n} open",shop_add_placeholder:"Add something",shop_add_label:"Add something to the shopping list",shop_adding:"Adding …",shop_suggest_label:"Suggestions",shop_suggest_add:"Add {name}",shop_tabs_label:"Sort the list",shop_by_aisle:"In the shop",shop_by_recipe:"By recipe",shop_without_recipe:"Without a recipe",shop_comes_picnic:"Comes with Picnic",shop_for_picnic_one:"{n} thing for Picnic",shop_for_picnic_other:"{n} things for Picnic",shop_for_picnic_long_one:"{n} thing is set aside for Picnic.",shop_for_picnic_long_other:"{n} things are set aside for Picnic.",shop_to_picnic:"Hand to Picnic",shop_to_picnic_n_one:"Hand {n} thing to Picnic",shop_to_picnic_n_other:"Hand {n} things to Picnic",shop_picnic_none:"Nothing is set aside for Picnic.",shop_picnic_open:"To Picnic",shop_buyer_label:"Who shops for {name}",shop_buyer_self:"Myself",shop_buyer_picnic:"Picnic",shop_also_for:"also for {names}",shop_for_dishes:"for {names}",shop_things_one:"{n} thing",shop_things_other:"{n} things",shop_more_about:"More about {name}",shop_cart:"In the Picnic cart",shop_cart_undo:"Take {name} out of the Picnic cart again",shop_cart_undone:"“{name}” is out of the Picnic cart again.",shop_cart_undo_failed:"That could not be taken out of the Picnic cart.",shop_maybe_short:"Maybe in the Picnic cart",shop_maybe:"Maybe in the cart: Picnic's answer was not clear. Check the Picnic app and take it out there if needed.",shop_not_in_cart:"Not in the cart",shop_not_in_cart_for:"{name} is not in the cart",shop_not_in_cart_done:"“{name}” is back on the list and can go into the cart again.",shop_cart_hint:"Already in the cart: {qty}",shop_done_fold:"Done ({n})",shop_done_hint_one:"Tap a thing to put it back on the list. Done things stay here for {n} day.",shop_done_hint_other:"Tap a thing to put it back on the list. Done things stay here for {n} days.",shop_back_on_list:"{name} back on the list",shop_all_done:"All done.",shop_empty_hint:"What you type in here or send over from the week stands on the list then.",shop_to_week:"To the week",shop_reload:"Reload",shop_pull:"Release to reload",shop_failed:"The shopping list could not be loaded.",shop_store_down:"The shopping list cannot be reached right now.",shop_reload_failed:"The shopping list could not be reloaded just now. What stands here may be out of date.",shop_checked:"“{name}” ticked off.",shop_check_failed:"“{name}” could not be ticked off.",shop_unchecked:"“{name}” is back on the list.",shop_uncheck_failed:"“{name}” could not be put back on the list.",shop_added:"New on the list: {name}",shop_added_amount:"New on the list: {name}, {amount}",shop_merged:"{name}: {amount} added, now {total}",shop_set:"{name}: now {total}",shop_set_none:"{name}: now without an amount",shop_exists:"{name} is on the list already",shop_add_failed:"That could not be added.",shop_invalid_add:"Write a name of at most 120 characters, for example “Milk 2 l”.",shop_amount_label:"Amount",shop_amount_hint:"For example 2 l, 500 g or 3. Empty means: without an amount.",shop_amount_same:"The amount was like that already.",shop_invalid_amount:"The amount has at most 60 characters.",shop_entry_changed:"The entry was changed meanwhile. It now reads: {current}.",shop_entry_changed_none:"The entry was changed meanwhile. It now has no amount.",shop_update_failed:"The amount could not be changed.",shop_department:"Change aisle",shop_department_title:"Aisle",shop_department_now:"“{name}” is now under {dept}.",shop_department_failed:"The aisle could not be changed.",shop_remove:"Take off the list",shop_removed:"“{name}” is off the list.",shop_remove_failed:"“{name}” could not be taken off the list.",shop_undo_failed:"Undo did not work.",shop_buyer_failed:"The choice could not be saved.",shop_no_amount:"no amount",err_not_on_list:"The entry is no longer on the shopping list.",err_item_gone:"This item no longer exists. Add it anew.",err_not_done:"The entry is no longer under “Done”.",err_unknown_department:"This aisle no longer exists.",err_undo_expired:"Undo is no longer possible.",err_picnic_unavailable:"Picnic cannot be reached right now. Please check the Picnic integration in Home Assistant.",picnic_word:"Picnic",picnic_back:"Shopping list",picnic_products_one:"{n} product",picnic_products_other:"{n} products",picnic_about:"about {sum}",picnic_unpriced_one:"{n} without a price",picnic_unpriced_other:"{n} without a price",picnic_none_chosen:"Nothing chosen",picnic_none_hint:"Tick what should go into the Picnic cart.",picnic_missing_one:"{n} still without a product",picnic_missing_other:"{n} still without a product",picnic_for:"For Picnic",picnic_self_fold:"You buy yourself ({n})",picnic_never_fold:"Never at Picnic ({n})",picnic_maybe_head:"Maybe in the cart",picnic_empty_title:"Nothing is set aside for Picnic",picnic_empty_hint:"On the shopping list, under “By recipe”, you choose what Picnic should bring.",picnic_to_list:"To the shopping list",picnic_never_order:"EatFresh never orders. You check the cart and order yourself in the Picnic app.",picnic_cart_label:"What goes into the cart",picnic_send:"Into the Picnic cart",picnic_send_short:"Into the cart",picnic_sending:"Adding to the cart …",picnic_sending_progress:"{done} of {total} entries",picnic_take:"Put into the cart: {name}",picnic_choose:"Choose product",picnic_choose_for:"Choose a product for {name}",picnic_change_for:"Change the product for {name}",picnic_qty:"Pieces: {name}",picnic_less:"One piece less",picnic_more:"One piece more",picnic_small_less:"One small pack less",picnic_small_more:"One small pack more",picnic_each:"{price} each",picnic_no_price:"no price",picnic_small_tag:"Smaller pack",picnic_small_change_for:"Change the smaller pack for {name}",picnic_rest:"A smaller pack is enough for the rest (about {rest}).",picnic_rest_choose:"Choose",picnic_rest_choose_for:"Choose a smaller pack for {name}",picnic_row_failed:"Did not work: {message}",picnic_take_back:"Include again",picnic_take_back_for:"Include {name} again",picnic_not_set_up_title:"Picnic is not set up",picnic_not_set_up_hint:"Set up the Picnic integration in Home Assistant. After that you put products into the Picnic cart here.",picnic_off_title:"Picnic is not running right now",picnic_off_hint:"You can look at the list. Adding to the cart works again once Picnic is running.",picnic_no_search:"Picnic's product search is not available right now. You can still add products you chose before to the cart.",picnic_result_label:"Result",picnic_done_one:"{n} product is in the Picnic cart",picnic_done_other:"{n} products are in the Picnic cart",picnic_done_hint:"You can only order in the Picnic app.",picnic_undo_all:"Undo all",picnic_undoing:"Taking out …",picnic_undo_all_done:"Taken out of the Picnic cart again.",picnic_undo_part_one:"{n} of {total} entries is out of the cart again.",picnic_undo_part_other:"{n} of {total} entries are out of the cart again.",picnic_undo_none:"Nothing was taken out of the cart.",picnic_undo_untried_one:"{n} entry was not tried: EatFresh stopped at the error before.",picnic_undo_untried_other:"{n} entries were not tried: EatFresh stopped at the error before.",picnic_send_failed:"That did not work.",picnic_failed_title:"Nothing went into the Picnic cart.",picnic_unclear_title:"It is unclear whether anything is in the Picnic cart.",picnic_unclear_hint:"Check the shopping list.",picnic_partial_lead:"Not everything got into your Picnic cart.",picnic_partial_lead_maybe:"It is not certain that everything is in your Picnic cart.",picnic_partial_head_one:"{n} of {total} entries is fully in your Picnic cart.",picnic_partial_head_other:"{n} of {total} entries are fully in your Picnic cart.",picnic_partial_rest_one:"{n} entry did not work. It is marked below and stays ticked, so you can try again.",picnic_partial_rest_other:"{n} entries did not work. They are marked below and stay ticked, so you can try again.",picnic_stopped:"EatFresh stopped at the first error and did not try the other products.",picnic_maybe_one:"For {n} product it is not clear whether it is in the cart: Picnic did not answer in time or not clearly. Check the Picnic app. EatFresh does not add it again by itself and does not take it out.",picnic_maybe_other:"For {n} products it is not clear whether they are in the cart: Picnic did not answer in time or not clearly. Check the Picnic app. EatFresh does not add them again by itself and does not take them out.",picnic_small_missing_one:"For {n} entry only the main product got in, the smaller pack is missing.",picnic_small_missing_other:"For {n} entries only the main product got in, the smaller pack is missing.",picnic_product_title:"Product for {name}",picnic_product_sub:"for {amount}",picnic_product_sub_count:"{n} on the list",picnic_small_title:"Smaller pack for {name}",picnic_small_sub:"for the rest of about {rest}",picnic_small_rest:"for about {rest}",picnic_remembered:"Remembered",picnic_forget:"Forget",picnic_forget_for:"Forget the product for {name}",picnic_search_label:"Search Picnic",picnic_search:"Search",picnic_searching:"Searching …",picnic_search_hint:"Tap “Search”. EatFresh remembers your choice for next time.",picnic_small_hint:"Looking for a pack for the rest of about {rest}. Tap “Search”.",picnic_search_none:"Nothing found at Picnic. Try another word.",picnic_search_failed:"The Picnic search did not work.",picnic_hits_label:"Hits",picnic_fits_rest:"enough for the rest",picnic_small_search:"Search a smaller pack",picnic_small_remove:"Remove",picnic_small_remove_for:"Remove the smaller pack for {name}",picnic_never:"Never buy at Picnic",picnic_mapped:"Remembered for “{name}”. It also holds next time.",picnic_map_failed:"The product could not be remembered.",picnic_forgot:"Forgot the product for “{name}”.",picnic_forget_failed:"Forgetting did not work.",picnic_skipped:"“{name}” never goes into the Picnic cart now.",picnic_unskipped:"“{name}” is back in.",picnic_skip_failed:"That did not work.",picnic_amount_failed:"The pieces could not be remembered.",picnic_small_mapped:"Remembered as the smaller pack for “{name}”.",picnic_small_removed:"Smaller pack for “{name}” removed.",picnic_small_failed:"The smaller pack could not be remembered.",picnic_small_remove_failed:"The smaller pack could not be removed.",picnic_confirm_title:"Put into the Picnic cart?",picnic_confirm_products:"Products",picnic_confirm_unpriced:"of these without a price",picnic_confirm_sum:"Sum",picnic_confirm_go:"Put into the cart",picnic_code_not_set_up:"The Picnic integration is not set up in Home Assistant.",picnic_code_not_loaded:"The Picnic integration is set up but not running. Check it in Home Assistant under Settings, Devices & services.",picnic_code_unknown_form:"The Picnic integration has changed. With this version EatFresh cannot put anything into the Picnic cart.",picnic_code_no_search:"This version of the Picnic integration offers no product search.",picnic_code_no_remove:"Taking it out does not work here. Remove it from the cart in the Picnic app.",picnic_code_auth:"Picnic rejected the login. Sign in again in the Picnic integration of Home Assistant.",picnic_code_timeout:"Picnic did not answer in time. Try again in a moment.",picnic_code_error:"Picnic reported an error.",picnic_code_nothing_to_undo:"There is nothing to undo for this entry.",picnic_code_busy:"Products are being added to the Picnic cart already. Wait a moment.",picnic_code_twice:"The entry was in the request twice.",picnic_code_not_on_list:"The entry is no longer on the shopping list.",picnic_code_already_sent:"The entry is in the Picnic cart already.",picnic_code_maybe_sent:"Picnic's answer was not clear. It may be in the cart anyway. Check the Picnic app.",picnic_code_not_added:"Picnic did not put the product into the cart, for example because it is not available right now. EatFresh stopped.",picnic_code_not_tried:"Not tried: EatFresh stopped at the error before.",picnic_code_search_running:"A search at Picnic is running already. Wait until it is done.",picnic_code_call_running:"Picnic is still busy with the call before. Try again later. If that does not help, restart Home Assistant.",picnic_code_cart_unreadable:"EatFresh could not read the Picnic cart and changed nothing. Try again later.",picnic_code_cart_changed:"The Picnic cart has fewer pieces of it than EatFresh put in. EatFresh took nothing out. Check the Picnic app.",picnic_code_maybe_no_undo:"For “maybe in the cart” EatFresh takes nothing out. Check the Picnic app and take it out there.",readme_sugg_plan:"Add to week plan",readme_sugg_save:"Add to collection",readme_sugg_more:"Other ideas",readme_auto_saved:"Saved to your collection.",readme_auto_existing:"Was already in your collection.",readme_show_hidden:"Show hidden",readme_unhide:"Show again",readme_miss_forget:"Remove from recipe",readme_week_to_shopping:"Add the week’s ingredients to the shopping list",readme_plan_servings_listed:"The week is already on the shopping list. The list does not change.",readme_move_item:"Move to another day …",readme_note_delete:"Delete",readme_shop_dept_change:"Change category",readme_shop_done_hint:"goes away after {n} days",readme_shop_uncheck:"Back on the list",readme_shop_show_skipped:"Show excluded",readme_shop_in_cart_title:"In the cart",readme_shop_pick_small:"Choose smaller package",readme_shop_small_remove:"Remove smaller package",readme_link_open:"Recipe link",readme_link_title:"Paste a recipe link",readme_shop_send:"Add to Picnic cart"}};let Fe="de",qe="de",Ne=new Intl.PluralRules("de");const Le=()=>Fe,Ue=()=>qe;function Ie(e){const t=(e??"").trim()||"en",i=/^de(-|_|$)/i.test(t)?"de":"en";let n=/^(de|en)(-|$)/i.test(t)?t:i;try{new Intl.DateTimeFormat(n)}catch{n=i}return(i!==Fe||n!==qe)&&(Fe=i,qe=n,Ne=new Intl.PluralRules(i),!0)}const Oe=(e,t)=>t?e.replace(/\{(\w+)\}/g,(e,i)=>i in t?String(t[i]):e):e;function We(e,t){return Oe(De[Fe][e],t)}function Be(e,t,i){const n="one"===Ne.select(t)?"one":"other";return Oe(De[Fe][`${e}_${n}`],{n:t,...i})}function je(e,t){return De[Fe][e].split(/(\{\w+\})/).map(e=>{const i=/^\{(\w+)\}$/.exec(e);return i&&i[1]in t?t[i[1]]:e})}const He=["eatfresh-panel","efa-frame"].some(e=>void 0!==customElements.get(e)),Ke=Symbol.for("eatfresh.update-noted");function Ze(e,t){He?function(){const e=window;if(e[Ke])return;e[Ke]=!0;const t=document.querySelector("home-assistant");Ie(t?.hass?.locale?.language??t?.hass?.language??document.documentElement.lang);const i={message:We("update_note"),action:{text:We("update_reload"),action:()=>location.reload()},duration:-1,dismissable:!0};(t??window).dispatchEvent(new CustomEvent("hass-notification",{detail:i,bubbles:!0,composed:!0}))}():customElements.get(e)||customElements.define(e,t)}const Ve=e=>t=>Ze(e,t);let Ge=class extends ce{constructor(){super(...arguments),this.heading="",this.sub="",this.wide=!1,this.edge="",this.onKey=e=>{"Escape"===e.key&&this.dlg.open&&(e.preventDefault(),this.dlg.close())}}static{this.styles=[Re,Ce,o`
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
    `]}firstUpdated(){this.dlg.show(),this.dlg.focus(),window.addEventListener("keydown",this.onKey),Pe.lockScroll(!0)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this.onKey),Pe.lockScroll(!1)}closed(){Pe.lockScroll(!1),this.dispatchEvent(new CustomEvent("closed"))}render(){return j`<div class="scrim" @click=${()=>this.dlg.close()}></div>
      <dialog aria-label=${this.heading} aria-modal="true" tabindex="-1" @close=${this.closed}>
        <header>
          <div class="titles">
            <h2>${this.heading}</h2>
            ${this.sub?j`<p class="sub">${this.sub}</p>`:Z}
          </div>
          <button class="icon-btn" aria-label=${We("close")} @click=${()=>this.dlg.close()}>${Te("x")}</button>
        </header>
        <div class="body"><slot></slot></div>
      </dialog>`}};e([Se()],Ge.prototype,"heading",void 0),e([Se()],Ge.prototype,"sub",void 0),e([Se({type:Boolean,reflect:!0})],Ge.prototype,"wide",void 0),e([Se({reflect:!0})],Ge.prototype,"edge",void 0),e([Ae("dialog")],Ge.prototype,"dlg",void 0),Ge=e([Ve("efa-sheet")],Ge);const Ye=["not_set_up","not_loaded","unknown_form","no_search","no_remove","auth","timeout","error","nothing_to_undo","busy","twice","not_on_list","already_sent","maybe_sent","not_added","not_tried","search_running","call_running","cart_unreadable","cart_changed","maybe_no_undo"],Je=e=>Ye.includes(e);function Qe(e){const t=(e??"").replace(/^picnic_/,"");return We(`picnic_code_${Je(t)?t:"error"}`)}const Xe={kitchenowl_error:"err_store",kitchenowl_auth:"err_auth",source_error:"err_source",source_blocked:"err_blocked",not_found:"err_not_found",already_planned:"err_already_planned",unscheduled_entry:"err_unscheduled_entry",plan_entry_lost:"err_plan_entry_lost",not_loaded:"err_not_loaded",unknown_command:"err_old_core",offline:"err_offline",not_on_list:"err_not_on_list",item_gone:"err_item_gone",not_done:"err_not_done",unknown_department:"err_unknown_department",undo_expired:"err_undo_expired",picnic_unavailable:"err_picnic_unavailable",picnic_error:"picnic_code_error"},et=new Set(["already_planned","unscheduled_entry","plan_entry_lost"]);function tt(e){const t=e??{},i=t.error&&"object"==typeof t.error?t.error:t;return i.translation_key&&et.has(i.translation_key)||"string"==typeof i.translation_key&&i.translation_key.startsWith("picnic_")&&Je(i.translation_key.slice(7))?{code:i.translation_key}:"number"==typeof i.code?{code:"offline"}:"string"==typeof i.code&&i.code?i.translation_placeholders?{code:i.code,where:i.translation_placeholders}:{code:i.code}:(e instanceof Error&&console.error(e),{code:"unknown"})}function it(e,t="err_unknown"){return e&&e.code.startsWith("picnic_")&&Je(e.code.slice(7))?Qe(e.code):We(e&&Xe[e.code]||t)}const nt=e=>String(e).padStart(2,"0"),st=e=>`${e.getFullYear()}-${nt(e.getMonth()+1)}-${nt(e.getDate())}`,at=e=>{const[t,i,n]=e.split("-").map(Number);return new Date(t,(i??1)-1,n??1)},ot=(e,t)=>{const i=at(e);return i.setDate(i.getDate()+t),st(i)},rt=e=>ot(e,-(at(e).getDay()+6)%7),lt=e=>Array.from({length:7},(t,i)=>ot(e,i)),ct=new Map,dt=e=>{const t=`${Ue()}|${JSON.stringify(e)}`;let i=ct.get(t);return i||ct.set(t,i=new Intl.DateTimeFormat(Ue(),e)),i},ht=e=>dt({weekday:"long"}).format(at(e)),pt=e=>dt({weekday:"short"}).format(at(e)).replace(/\.$/,"").slice(0,2),ut=e=>dt({day:"numeric",month:"numeric"}).format(at(e)),ft=e=>`${ht(e)}, ${ut(e)}`,gt=(e,t)=>e===t?We("today_lc"):e===ot(t,1)?We("tomorrow_lc"):ht(e),mt=e=>`${ut(e)}–${ut(ot(e,6))}`,_t=e=>{if(null==e||!Number.isFinite(e)||e<=0)return"";const t=Math.round(e),i=Math.floor(t/60),n=t%60;return i?n?We("hours_minutes",{h:i,m:n}):We("hours",{h:i}):We("minutes",{n})},bt=e=>Be("servings",e),vt=(e,t)=>null==e||!Number.isInteger(e)||e<1||e>99?null:e>=2&&e<=8?t:e,kt=e=>e.toLocaleString(Ue(),{maximumFractionDigits:3,useGrouping:!1}),yt={.25:"¼",.5:"½",.75:"¾"},wt=e=>{const t=Math.floor(e),i=yt[String(Math.round(1e3*(e-t))/1e3)];return i?`${t>0?t:""}${i}`:kt(e)},xt={Zehe:"Zehen",Dose:"Dosen",Prise:"Prisen",Packung:"Packungen",Scheibe:"Scheiben",Stange:"Stangen",Flasche:"Flaschen",Glas:"Gläser"},$t=(e,t)=>"de"===Le()&&t>1?xt[e]??e:e,St=e=>{const t=Number(e.trim());return Number.isFinite(t)?kt(t):e},zt=e=>{const t=/^(\d+(?:[.,]\d+)?)[ \t]*(\p{L}[\p{L}.]*)?(.*)$/u.exec(e);if(!t||/^\d{1,3}\.\d{2}0$/.test(t[1]))return e;const i=Number(t[1].replace(",","."));return Number.isFinite(i)?`${wt(i)}${t[2]?` ${$t(t[2],i)}`:""}${t[3]}`:e},At=e=>{const t=(e=>{const t=[];let i=0,n="";for(let s=0;s<e.length;s++){const a=e[s];"("===a?i+=1:")"===a&&i>0&&(i-=1);const o=/\d/.test(e[s-1]??"")&&/\d/.test(e[s+1]??"");","!==a||0!==i||o?n+=a:(t.push(n.trim()),n="")}return t.push(n.trim()),t.filter(Boolean)})(e.trim());if(!t.length)return{qty:"",note:""};const i=zt(t[0]);return(/^[\d¼½¾]/.test(i)?i.length<=16:i.length<=8&&!i.startsWith("("))?{qty:i,note:t.slice(1).join(", ")}:{qty:"",note:t.join(", ")}},Pt=e=>{const t=(t,i=0)=>({title:e.slice(0,t+i).trim().replace(/[,–-]$/,"").trim(),sub:e.slice(t+i).replace(/^[,\s]+/,"").trim()});let i=e.indexOf("! ");if(i>0)return t(i,1);if(i=e.search(/,? dazu /),i>0)return t(i);if(e.length>44)for(const n of[" mit "," with "," in "])if(i=e.indexOf(n),i>8)return t(i);return{title:e,sub:""}},Et=e=>{const t=Pt(e).title,i=t.search(/,| (mit|in|auf|an|aus|vom|von|nach|à la|alla|with) /);return i>2?t.slice(0,i).trim():t},Tt=e=>{if(!e)return!1;try{const t=new URL(e.trim());return"https:"===t.protocol||"http:"===t.protocol}catch{return!1}},Rt=e=>Tt(e)?new URL(e.trim()).hostname.replace(/^www\./,""):"",Ct=e=>({kind:"own",id:e}),Mt=e=>({kind:"hit",key:e}),Dt=e=>"own"===e.kind?`o${e.id}`:`h${e.key}`,Ft=(e,t)=>Dt(e)===Dt(t),qt=e=>"own"===e.kind?String(e.id):`treffer/${(e=>{let t="";for(const i of(new TextEncoder).encode(e))t+=String.fromCharCode(i);return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")})(e.key)}`,Nt=e=>"aendern"===e.name?`rezept/${e.id}/aendern`:"neu"===e.name?"rezept/neu":"rezept"===e.name?"own"===e.ref.kind?`rezept/${e.ref.id}`:qt(e.ref):"kochen"===e.name?`kochen/${qt(e.ref)}`:e.name,Lt=e=>e&&/^[1-9]\d{0,14}$/.test(e)?Ct(Number(e)):null,Ut=e=>{const t=e?(e=>{try{const t=atob(e.replace(/-/g,"+").replace(/_/g,"/")),i=new TextDecoder("utf-8",{fatal:!0}).decode(Uint8Array.from(t,e=>e.charCodeAt(0)));return i||null}catch{return null}})(e):null;return t?Mt(t):null},It=e=>{const t=e.replace(/^\/+/,"").split("/"),i=t.slice(1).join("/");switch(t[0]){case"search":case"link":return{route:{name:"rezepte"},tab:"entdecken"};case"collection":{const e=Number(t[1]);return t[1]&&Number.isInteger(e)&&e>0&&Number.isSafeInteger(e)?{route:{name:"rezept",ref:Ct(e)},tab:null}:{route:{name:"rezepte"},tab:"kochbuch"}}case"planner":return{route:{name:"woche"},tab:null};case"shopping":return{route:{name:"einkauf"},tab:null};case"recipe":{const e=(e=>{try{return decodeURIComponent(e)}catch{return""}})(i);return e?{route:{name:"rezept",ref:Mt(e)},tab:null}:{route:{name:"rezepte"},tab:"entdecken"}}default:return null}},Ot=e=>{const t=(e=>{const t=e.replace(/^\/+|\/+$/g,"").split("/");let i=null;switch(t[0]){case"":case"start":return 1===t.length?{name:"start"}:null;case"woche":return 1===t.length?{name:"woche"}:null;case"rezepte":return 1===t.length?{name:"rezepte"}:null;case"einkauf":return 1===t.length?{name:"einkauf"}:null;case"picnic":return 1===t.length?{name:"picnic"}:null;case"rezept":return 2===t.length&&"neu"===t[1]?{name:"neu"}:(i=2===t.length||3===t.length&&"aendern"===t[2]?Lt(t[1]):null,"own"===i?.kind&&3===t.length?{name:"aendern",id:i.id}:i?{name:"rezept",ref:i}:null);case"treffer":return i=2===t.length?Ut(t[1]):null,i?{name:"rezept",ref:i}:null;case"kochen":return i=2===t.length?Lt(t[1]):3===t.length&&"treffer"===t[1]?Ut(t[2]):null,i?{name:"kochen",ref:i}:null;default:return null}})(e);if(t)return{route:t,tab:null,anew:""===e.replace(/\/+$/,"")};const i=It(e);return i?{...i,anew:!0}:{route:{name:"start"},tab:null,anew:!0}},Wt=e=>{window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:e}}))};const Bt=new class{constructor(){this.route={name:"start"},this.epoch=0,this.restore=null,this.stack=["start"],this.scroll=new Map,this.listeners=new Set,this.listening=!1,this.guard=null,this.wanted=null}hold(e){this.guard=e}ask(e){return!this.guard||this.guard(e)}enter(){if(!this.listening){this.listening=!0;const e=()=>this.sync();window.addEventListener("location-changed",e),window.addEventListener("popstate",e)}const e=this.read(),t=null===e?null:Ot(e);this.route=t?.route??{name:"start"},this.wanted=t?.tab??null,this.stack=[Nt(this.route)],this.scroll.clear(),this.restore=null,this.epoch+=1,setTimeout(()=>{const e=this.read();if(null===e)return;const t=Ot(e);t.anew&&this.rename(t.route)},0);for(const e of this.listeners)e()}rename(e){history.replaceState(history.state,"",this.link(e)),Wt(!0)}take(){const e=this.wanted;return this.wanted=null,e}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}read(){const e=location.pathname,t=Pe.prefix;return e===t||e===`${t}/`?"":e.startsWith(`${t}/`)?e.slice(t.length+1):null}link(e){return`${Pe.prefix}/${Nt(e)}`}sync(){const e=this.read();if(null===e)return;const t=Ot(e);if(t.anew)return t.tab&&(this.wanted=t.tab),void this.rename(t.route);const i=t.route,n=Nt(this.route),s=Nt(i);if(s!==n){if(this.guard){const e=this.stack[this.stack.length-2]===s,t=this.link(i);if(!this.guard(()=>e?history.back():this.goPath(t)))return history.pushState(null,"",this.link(this.route)),void Wt(!0)}this.scroll.set(n,Pe.scrollY()),this.stack[this.stack.length-2]===s?(this.stack.pop(),this.restore=this.scroll.get(s)??0):(this.stack.push(s),this.restore=null),this.route=i,this.epoch+=1;for(const e of this.listeners)e()}else if(this.wanted)for(const e of this.listeners)e()}go(e){Nt(e)!==Nt(this.route)&&this.ask(()=>this.go(e))&&(history.pushState(null,"",this.link(e)),Wt(!1))}goPath(e){e!==location.pathname&&this.ask(()=>this.goPath(e))&&(history.pushState(null,"",e),Wt(!1))}replace(e,t=!1){const i=Nt(e);if(i!==Nt(this.route)){this.route=e,this.stack[this.stack.length-1]=i,t&&(this.restore=null,this.epoch+=1),history.replaceState(history.state,"",this.link(e)),Wt(!0);for(const e of this.listeners)e()}}get previous(){return this.stack[this.stack.length-2]??null}back(e){this.ask(()=>this.back(e))&&(this.stack.length>1?history.back():this.go(e))}close(e){this.ask(()=>this.close(e))&&(this.stack.length>1?history.back():this.replace(e,!0))}},jt=e=>Bt.link(e);function Ht(e,t={}){const i=Pe.hass;return i?i.callWS({type:e,...t}):Promise.reject({code:"offline"})}const Kt={401:"photo_auth",408:"photo_timeout",413:"photo_too_large",415:"invalid_format",422:"photo_unreadable",503:"not_loaded"};const Zt=e=>({id:e.id,name:e.name,unit_quantity:e.unit_quantity??null,price:e.price??null}),Vt=new Set(["fbclid","gclid","gclsrc","dclid","gbraid","wbraid","msclkid","yclid","twclid","ttclid","igshid","igsh","li_fat_id","mc_cid","mc_eid","mkt_tok","_ga","_gl","_hsenc","_hsmi","oly_anon_id","oly_enc_id","vero_id","s_cid","ncid","amp","ref","share"]),Gt=["utm_","pk_","mtm_","hsa_"],Yt=[":80",":443"],Jt=/^[A-Za-z][A-Za-z0-9+\-.]*$/,Qt="[\\t\\n\\u000b\\f\\r\\u001c-\\u001f \\u0085\\u00a0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000]",Xt=new RegExp(`^${Qt}+|${Qt}+$`,"g");function ei(e){return e.includes("%")?e.replace(/(?:%[0-9A-Fa-f]{2})+/g,e=>{const t=new Uint8Array(e.length/3);for(let i=0;i<t.length;i+=1)t[i]=parseInt(e.slice(3*i+1,3*i+3),16);return new TextDecoder("utf-8").decode(t)}):e}const ti=e=>encodeURIComponent(e).replace(/[!'()*]/g,e=>`%${e.charCodeAt(0).toString(16).toUpperCase()}`).replace(/%20/g,"+"),ii=(e,t)=>{const i=[...e],n=[...t];for(let e=0;e<Math.min(i.length,n.length);e+=1){const t=i[e].codePointAt(0)-n[e].codePointAt(0);if(t)return t}return i.length-n.length},ni=(e,t)=>ii(e[0],t[0])||ii(e[1],t[1]);function si(e){const t=(e=>e.replace(Xt,""))(e);if(!t)return"";try{const e=function(e){let t=e.replace(/^[\u0000- ]+/,"").replace(/[\t\r\n]/g,"");const i=t.indexOf(":");i>0&&Jt.test(t.slice(0,i))&&(t=t.slice(i+1));let n="";if(t.startsWith("//")){const e=["/","?","#"].map(e=>t.indexOf(e,2)).filter(e=>e>=0),i=e.length?Math.min(...e):t.length;if(n=t.slice(2,i),t=t.slice(i),n.includes("[")!==n.includes("]"))throw new Error("bracket")}const s=t.indexOf("#");s>=0&&(t=t.slice(0,s));const a=t.indexOf("?");return a>=0?{netloc:n,path:t.slice(0,a),query:t.slice(a+1)}:{netloc:n,path:t,query:""}}(t.includes("//")?t:`//${t}`);let i=e.netloc.slice(e.netloc.lastIndexOf("@")+1).toLowerCase().replace(/\.+$/,"");for(const e of Yt)i.endsWith(e)&&(i=i.slice(0,-e.length));i.startsWith("www.")&&(i=i.slice(4));const n=e.path.split("/").filter(Boolean).map(e=>ei(e).replace(/\//g,"%2F"));n.length&&"amp"===n[n.length-1].toLowerCase()&&n.pop(),n.length&&"amp"===n[0].toLowerCase()&&n.shift();const s=n.length?`/${n.join("/")}`:"",a=(e=>e.split("&").filter(Boolean).map(e=>{const t=e.indexOf("="),[i,n]=t<0?[e,""]:[e.slice(0,t),e.slice(t+1)];return[ei(i.replace(/\+/g," ")),ei(n.replace(/\+/g," "))]}))(e.query).filter(([e])=>!(e=>{const t=e.trim().toLowerCase();return Vt.has(t)||Gt.some(e=>t.startsWith(e))})(e)).sort(ni),o=a.length?`?${a.map(([e,t])=>`${ti(e)}=${ti(t)}`).join("&")}`:"";return`${i}${s}${o}`}catch{return""}}const ai=e=>null!==e.sent_at&&!e.sent_uncertain,oi=e=>e.replace(/^[^\p{L}\p{N}]+/u,"").trim()||e,ri=3e4,li=e=>({data:e,state:"idle",failure:null,at:0,seq:0}),ci=e=>({ok:!0,value:e}),di=e=>({ok:!1,failure:tt(e)}),hi=e=>e.trim().toLocaleLowerCase(),pi=e=>`${e.id}@${e.date}`,ui=e=>e.image?{small:e.image_small||e.image,large:e.image_large||e.image,color:e.color||null}:null,fi=e=>({id:e.kitchenowl_id,name:e.name??"",photo:ui(e),servings:e.servings??null,base:e.base??null,onList:!!e.on_list}),gi=(e,t,i)=>hi([e,...t,...i].join(" ")),mi=e=>({id:e.kitchenowl_id,name:e.name??"",photo:ui(e),source:e.source??null,minutes:e.time??null,yields:e.yields??null,tags:e.tags??[],hidden:!!e.hidden,items:e.items??[],hay:gi(e.name??"",e.tags??[],e.items??[])}),_i=e=>({ref:Mt(e.key),title:e.title??"",photo:ui(e),minutes:e.total_time??null,sourceId:e.source??"",url:e.url??"",servings:null}),bi=(e,t)=>{const i=(e.name??"").trim(),n=(e.raw??"").trim(),s=!(null!=e.amount||!!e.unit)&&i&&n.length>i.length&&hi(n).endsWith(hi(i))?n.slice(0,n.length-i.length).trim():"";return{name:i||n,desc:s,amount:e.amount??null,unit:e.unit??null,note:e.note??null,roundedFrom:e.portion?.rounded_from??null,missing:t.has(hi(i||n))}},vi=(e,t)=>{const i=t.recipe;return{ref:e,id:t.kitchenowl_id??null,title:i.title??"",photo:ui(i),url:i.url??"",sourceId:i.source??"",minutes:i.total_time??null,ingredients:(i.ingredients??[]).map(e=>bi(e,new Set)),steps:i.steps??[],tags:i.tags??[],saved:!!t.favorite,missing:[],servings:i.servings??null,base:i.servings??null,start:i.servings??null,scalable:!1}},ki=e=>"collection"===e.kind?{ref:Ct(e.recipe_id),title:e.title??"",photo:ui(e),minutes:e.total_time??null,sourceId:"",url:"",servings:e.servings??null}:{ref:Mt(e.key),title:e.title??"",photo:ui(e),minutes:e.total_time??null,sourceId:e.source??"",url:e.url??"",servings:null};class yi{constructor(e){this.api=e,this.listeners=new Set,this.queue=Promise.resolve(),this.base={days:new Map,notes:new Map,unscheduled:[]},this.shown=null,this.weeks=new Map,this.ops=[],this.reads=0,this.looseApplied=0,this.marks=0,this.coreToday="",this.standard=3,this.nextTemp=-1,this.planServings=new Map,this.cookbook=li([]),this.cookIndex={of:[],byId:new Map},this.slots=new Map,this.ideasStock=li({list:[],fromSites:!0}),this.openStock=li(null),this.sourcesStock=li([]),this.tagsStock=li({categories:[],tags:[]}),this.hitSaved=new Map,this.hitUrls=new Map,this.hearts=new Map,this.taps=0,this.kept=new Map,this.ideasBusy=!1,this.shopBase=null,this.shopShown=null,this.shopOps=[],this.shopLoad="idle",this.shopFail=null,this.shopReads=0,this.shopReading=0,this.shopMarks=0,this.shopAt=0,this.shopTidyAsked=!0,this.shopHolds=0,this.shopWatchers=0,this.shopTick=0,this.shopQuiet=0,this.shopQueue=Promise.resolve(),this.shopBusy=new Set,this.shopSeen=new Map,this.readCookbook=async()=>(await this.api.cookbook()).map(mi),this.readIdeas=async()=>{const e=await this.api.suggestions(6),t=(e.suggestions??[]).filter(e=>e&&("collection"===e.kind||"new"===e.kind)).map(ki);return{list:t,fromSites:!1!==e.sources_ok}}}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}emit(){for(const e of this.listeners)e()}enqueue(e){const t=this.queue.then(e);return this.queue=t.catch(()=>{}),t}async fill(e,t){const i=++e.seq;"ready"!==e.state&&(e.state="loading",this.emit());try{const n=await t();if(i!==e.seq)return;e.data=n,e.state="ready",e.failure=null,e.at=Date.now()}catch(t){if(i!==e.seq)return;e.failure=tt(t),"ready"!==e.state&&(e.state="error")}this.emit()}need(e,t){"loading"!==e.state&&("ready"===e.state&&Date.now()-e.at<ri||this.fill(e,t))}visit(e,t=!1,i=!1){if(Pe.hass){if(this.needPlan(),"start"!==e.name&&"woche"!==e.name&&"rezepte"!==e.name||this.needCookbook(),"start"===e.name&&(this.need(this.openStock,()=>this.api.listOpen()),this.needIdeas(t),this.needSources()),"rezepte"===e.name&&(this.needIdeas(t),this.needSources(),this.needTags()),"aendern"!==e.name&&"neu"!==e.name||(this.needCookbook(),this.needTags()),"einkauf"===e.name||"picnic"===e.name){if(this.needCookbook(),this.shopReading)return;!t||i||"idle"===this.shopLoad?this.loadShop(!0):this.loadShop(!1)}if("rezept"===e.name||"kochen"===e.name){const t=this.slots.get(Dt(this.resolve(e.ref)));t?.recipe&&"ready"===t.state&&Date.now()-t.at>=ri&&this.loadRecipe(t,t.want??(t.recipe.scalable?t.recipe.servings:null))}}}retry(){"error"===this.planState&&this.loadMain(),"error"===this.cookbook.state&&this.needCookbook(),"error"===this.openStock.state&&this.fill(this.openStock,()=>this.api.listOpen()),"error"===this.tagsStock.state&&this.fill(this.tagsStock,()=>this.api.tags()),"error"===this.shopLoad&&this.loadShop(!1)}get today(){return this.coreToday||((e,t)=>{if(t)try{return new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit"}).format(e)}catch{}return st(e)})(new Date,Pe.zone)}get thisMonday(){return rt(this.today)}get defaultServings(){return this.standard}meta(e){let t=this.weeks.get(e);return t||this.weeks.set(e,t={has:!1,at:0,applied:0,pending:0,failure:null}),t}weekState(e){const t=this.weeks.get(e);return t?t.has?"ready":t.pending>0?"loading":t.failure?"error":"idle":"idle"}weekFailure(e){return this.weeks.get(e)?.failure??null}get planState(){return this.weekState(this.thisMonday)}boardState(e=this.thisMonday){const t=this.weekState(e);return"ready"!==t?t:"idle"===this.cookbook.state||"loading"===this.cookbook.state?"loading":"ready"}get planFailure(){return this.weekFailure(this.thisMonday)}get plan(){if(!this.shown){const e={days:new Map([...this.base.days].map(([e,t])=>[e,t.map(e=>({...e}))])),notes:new Map(this.base.notes),unscheduled:this.base.unscheduled.map(e=>({...e}))};for(const t of this.ops)t.apply(e);this.shown=e}return this.shown}planChanged(){this.shown=null,this.emit()}day(e){return{date:e,entries:this.plan.days.get(e)??[],note:this.plan.notes.get(e)??""}}week(e){return lt(e).map(e=>this.day(e))}entry(e){return this.plan.days.get(e.date)?.find(t=>t.id===e.id)}get unscheduled(){return this.plan.unscheduled}plannedDays(e){return this.week(e).filter(e=>e.entries.length||e.note).length}pending(e){const t=this.today;return this.week(e).filter(e=>e.date>=t).flatMap(e=>e.entries.filter(e=>!e.onList&&e.id>0).map(t=>({id:t.id,date:e.date})))}plannedOn(e){const t=this.today;return[...this.plan.days].filter(([i,n])=>i>=t&&n.some(t=>t.id===e)).map(([e])=>e).sort()}plannedServings(e){const t=this.resolve(e);if("own"!==t.kind)return null;const i=this.plannedOn(t.id)[0];return i?this.entry({id:t.id,date:i})?.servings??null:null}upcoming(e){const t=this.today;return[...this.plan.days].filter(([e])=>e>t).sort(([e],[t])=>e.localeCompare(t)).flatMap(([e,t])=>t.map(t=>({...t,date:e}))).slice(0,e)}needPlan(){const e=this.weeks.get(this.thisMonday);e?.pending||e?.has&&Date.now()-e.at<ri||this.loadMain()}needWeek(e){const t=this.meta(e);t.pending||t.has&&Date.now()-t.at<ri||this.loadWeeks(e,1)}retryWeek(e){this.loadWeeks(e,1)}async loadMain(){const e=ot(this.thisMonday,-7);await this.loadWeeks(e,4);const t=ot(this.thisMonday,-7);t!==e&&await this.loadWeeks(t,4)}async loadWeeks(e,t){const i=++this.reads,n=this.marks,s=Array.from({length:t},(t,i)=>ot(e,7*i));for(const e of s)this.meta(e).pending+=1;this.emit();try{const a=await this.api.planRange(e,t);for(const e of s)this.meta(e).pending-=1;this.applyRange(a,i,n)}catch(e){const t=tt(e);for(const e of s){const n=this.meta(e);n.pending-=1,i>n.applied&&(n.failure=t)}this.emit()}}applyRange(e,t,i){const n=new Set;for(const i of e.weeks??[]){const s=this.meta(i.week_start);if(!(t<s.applied)){for(const t of i.days??[]){this.base.days.set(t.date,(t.entries??[]).map(fi));const i=e.notes?.[t.date];i?this.base.notes.set(t.date,i):this.base.notes.delete(t.date)}s.has=!0,s.at=Date.now(),s.applied=t,s.failure=null,n.add(i.week_start)}}const s=t>=this.looseApplied;s&&(this.looseApplied=t,e.today&&(this.coreToday=e.today),e.default_servings&&(this.standard=e.default_servings),this.base.unscheduled=(e.unscheduled??[]).map(fi)),this.ops=this.ops.filter(e=>{if(null===e.doneAt||e.doneAt>i)return!0;for(const t of n)e.wait.delete(t);return s&&(e.loose=!1),e.wait.size>0||e.loose}),this.planChanged()}addOp(e,t,i=!1){const n=[...new Set(t.filter(e=>!!e).map(rt))],s={apply:e,mondays:n,wait:new Set(n),loose:i||t.includes(null),doneAt:null};return this.ops.push(s),this.planChanged(),s}settle(e){e.doneAt=++this.marks;for(const t of e.mondays.length?e.mondays:[this.thisMonday])this.loadWeeks(t,1)}undoOp(e){this.ops=this.ops.filter(t=>t!==e),this.planChanged();for(const t of e.mondays.length?e.mondays:[this.thisMonday])this.loadWeeks(t,1)}planAdd(e,t,i){const n=this.resolve(e.ref),s="own"===n.kind?this.cooks.get(n.id):void 0,a={id:"own"===n.kind?n.id:this.nextTemp--,name:e.title,photo:e.photo??s?.photo??null,servings:i??vt(s?.yields,this.standard),base:s?.yields??null,onList:!1},o=this.addOp(e=>{const i=e.days.get(t);i&&!i.some(e=>e.id===a.id)&&i.push({...a}),e.unscheduled=e.unscheduled.filter(e=>e.id!==a.id)},[t],!0);return this.enqueue(async()=>{try{let e=!1;if("hit"===n.kind){const t=await this.keep(n);a.id=t.id,e=t.created,this.planChanged()}return await this.api.planAdd(a.id,t,i),this.settle(o),ci({id:a.id,created:e})}catch(e){return this.undoOp(o),di(e)}})}planRemove(e){const t=this.addOp(t=>{const i=t.days.get(e.date);i&&t.days.set(e.date,i.filter(t=>t.id!==e.id))},[e.date]);return this.enqueue(async()=>{try{return await this.api.planRemove(e.id,e.date),this.settle(t),ci(void 0)}catch(e){return this.undoOp(t),di(e)}})}holdRemove(e,t){const i=this.addOp(i=>{if(null===t)i.unscheduled=i.unscheduled.filter(t=>t.id!==e);else{const n=i.days.get(t);n&&i.days.set(t,n.filter(t=>t.id!==e))}},[t]);let n=!1;const s=()=>{n||(n=!0,this.ops=this.ops.filter(e=>e!==i),this.planChanged())};return{cancel:s,commit:()=>n?Promise.resolve(ci(void 0)):null!==t&&this.entry({id:e,date:t})?(s(),Promise.resolve(ci(void 0))):(n=!0,this.enqueue(async()=>{try{return await this.api.planRemove(e,t),this.settle(i),ci(void 0)}catch(e){return this.undoOp(i),di(e)}}))}}planMove(e,t,i){const n=this.entry({id:e,date:t}),s=this.addOp(s=>{const a=s.days.get(t),o=a?.find(t=>t.id===e)??n;a&&s.days.set(t,a.filter(t=>t.id!==e));const r=s.days.get(i);r&&o&&!r.some(t=>t.id===e)&&r.push({...o})},[t,i]);return this.enqueue(async()=>{try{return await this.api.planMove(e,t,i),this.settle(s),ci(void 0)}catch(e){return this.undoOp(s),di(e)}})}setPlanServings(e,t,i){const n=pi(e);let s=this.planServings.get(n);if(s)s.box.n=t,s.done=i,this.planChanged();else{const a={n:t},o=this.addOp(t=>{const i=t.days.get(e.date)?.find(t=>t.id===e.id);i&&(i.servings=a.n)},[e.date]);s={key:e,box:a,op:o,timer:0,done:i},this.planServings.set(n,s)}window.clearTimeout(s.timer),s.timer=window.setTimeout(()=>this.sendPlanServings(n),400)}sendPlanServings(e){const t=this.planServings.get(e);if(!t)return;window.clearTimeout(t.timer),this.planServings.delete(e);const{key:i,box:n,op:s,done:a}=t,o=n.n;this.enqueue(async()=>{try{await this.api.planServings(i.id,i.date,o),this.settle(s),a(null)}catch(e){this.undoOp(s),a(tt(e))}})}flushPlanServings(){for(const e of[...this.planServings.keys()])this.sendPlanServings(e)}planNote(e,t){return this.enqueue(async()=>{try{await this.api.planNote(e,t);const i=this.addOp(i=>{t?i.notes.set(e,t):i.notes.delete(e)},[e]);return this.settle(i),ci(void 0)}catch(e){return di(e)}})}planToList(e){const t=new Set(e.map(pi)),i=this.addOp(e=>{for(const[i,n]of e.days)for(const e of n)t.has(pi({id:e.id,date:i}))&&(e.onList=!0)},e.map(e=>e.date));return this.enqueue(async()=>{const n=[];for(let t=0;t<e.length;t+=42){const s=e.slice(t,t+42);try{const e=await this.api.planToList(s.map(e=>({kitchenowl_id:e.id,date:e.date})));for(const t of e.results??[])"failed"===t.status&&n.push({id:t.kitchenowl_id,date:t.date,failure:{code:t.error??"unknown"}})}catch(s){if(0===t)return this.undoOp(i),di(s);const a=tt(s);for(const i of e.slice(t))n.push({...i,failure:a});break}}for(const e of n)t.delete(pi(e));return this.settle(i),this.planChanged(),this.fill(this.openStock,()=>this.api.listOpen()),ci({done:e.filter(e=>t.has(pi(e))),failed:n})})}get cooks(){return this.cookIndex.of!==this.cookbook.data&&(this.cookIndex={of:this.cookbook.data,byId:new Map(this.cookbook.data.map(e=>[e.id,e]))}),this.cookIndex.byId}needCookbook(){this.need(this.cookbook,this.readCookbook)}wantCookbook(){"error"===this.cookbook.state?this.reloadCookbook():this.needCookbook()}reloadCookbook(){return this.fill(this.cookbook,this.readCookbook)}get cookbookState(){return this.cookbook.state}get cookbookFailure(){return this.cookbook.failure}get saved(){return this.cookbook.data.filter(e=>!e.hidden)}cook(e){return this.cooks.get(e)}get hiddenRecipes(){return this.cookbook.data.filter(e=>e.hidden)}find(e){const t=hi(e).split(/\s+/).filter(Boolean);return this.saved.filter(e=>t.every(t=>e.hay.includes(t)))}needTags(){this.need(this.tagsStock,()=>this.api.tags())}get tagsSettled(){return"ready"===this.tagsStock.state||"error"===this.tagsStock.state}get allTags(){const{categories:e,tags:t}=this.tagsStock.data,i=this.cookbook.data.flatMap(e=>e.tags);return this.order([...new Set([...e,...t,...i])])}order(e){const{categories:t,tags:i}=this.tagsStock.data,n=e=>{const n=t.indexOf(e);if(n>=0)return n;const s=i.indexOf(e);return s>=0?t.length+s:Number.MAX_SAFE_INTEGER};return[...e].sort((e,t)=>n(e)-n(t)||e.localeCompare(t))}shelves(e=this.saved){const t=new Map;for(const i of e)for(const e of new Set(i.tags))t.set(e,(t.get(e)??0)+1);return this.order([...t.keys()]).map(e=>({tag:e,count:t.get(e)??0}))}showTags(e,t){this.cookbook.data=this.cookbook.data.map(i=>i.id===e?{...i,tags:t,hay:gi(i.name,t,i.items)}:i);const i=this.slots.get(Dt(Ct(e)));i?.recipe&&(i.recipe={...i.recipe,tags:t}),this.emit()}setTags(e,t){const i=this.cook(e)?.tags??this.slots.get(Dt(Ct(e)))?.recipe?.tags??[];return this.showTags(e,t),this.enqueue(async()=>{try{const i=await this.api.setTags(e,t);return this.showTags(e,i),this.reloadCookbook(),this.fill(this.tagsStock,()=>this.api.tags()),ci({tags:i})}catch(t){return this.showTags(e,i),di(t)}})}resolve(e){if("own"===e.kind)return e;const t=this.kept.get(e.key);return void 0===t?e:Ct(t)}isSaved(e){const t=this.hearts.get(Dt(e));if(void 0!==t)return t.saved;const i=this.resolve(e),n=this.hearts.get(Dt(i));if(void 0!==n)return n.saved;if("own"===i.kind){let e;for(const[t,n]of this.kept){const s=n===i.id?this.hearts.get(Dt(Mt(t))):void 0;s&&(!e||s.tap>e.tap)&&(e=s)}if(e)return e.saved}if("hit"===i.kind)return this.slots.get(Dt(i))?.recipe?.saved??this.hitSaved.get(i.key)??!1;const s=this.cooks.get(i.id);return s?!s.hidden:this.slots.get(Dt(i))?.recipe?.saved??!0}async keep(e){const t=await this.api.favorite(e.key);this.adopt(e,t.kitchenowl_id);const i=this.cooks.get(t.kitchenowl_id);i&&(i.hidden=!1);const n=this.slots.get(Dt(Ct(t.kitchenowl_id)));return n?.recipe&&!n.recipe.saved&&(n.recipe={...n.recipe,saved:!0}),this.hitSaved.delete(e.key),{id:t.kitchenowl_id,created:!!t.created,tags:Array.isArray(t.tags)?t.tags:[]}}keptIdOf(e){const t=this.slots.get(Dt(Mt(e)))?.recipe;if(null!=t?.id)return t.id;const i=t?.url||this.hitUrls.get(e)||this.ideasStock.data.list.find(t=>"hit"===t.ref.kind&&t.ref.key===e)?.url||"",n=si(i);if(!n)return null;const s=this.cookbook.data.find(e=>si(e.source??"")===n);return s?s.id:null}noteHits(e){for(const t of e)this.kept.has(t.key)||this.hitSaved.set(t.key,!!t.favorite),t.url&&this.hitUrls.set(t.key,t.url)}adopt(e,t){this.kept.set(e.key,t);const i=Ct(t),n=this.slots.get(Dt(e));n?.recipe&&!this.slots.has(Dt(i))&&this.slots.set(Dt(i),{...n,ref:i,at:0,seq:0,want:null,asked:null,timer:0,recipe:{...n.recipe,ref:i,id:t,saved:!0}});const s=this.ideasStock.data;this.ideasStock.data={...s,list:s.list.map(t=>Ft(t.ref,e)?{...t,ref:i}:t)},this.reloadCookbook(),this.emit()}setSaved(e,t){const i=Dt(this.resolve(e)),n=++this.taps;this.hearts.set(i,{saved:t,tap:n}),this.emit();const s=()=>{this.hearts.get(i)?.tap===n&&this.hearts.delete(i)};return this.enqueue(async()=>{try{const i=this.resolve(e);let n,a=i;if("hit"===i.kind&&t){const e=await this.keep(i);a=Ct(e.id),n=e.tags}else if("hit"===i.kind){const e=this.keptIdOf(i.key);if(null===e){await this.api.unfavorite(i.key),this.hitSaved.set(i.key,!1);const e=this.slots.get(Dt(i));e?.recipe?.saved&&(e.recipe={...e.recipe,saved:!1})}else await this.api.hide(e),this.adopt(i,e),this.hitSaved.delete(i.key),a=Ct(e)}else t?await this.api.unhide(i.id):await this.api.hide(i.id);if(s(),"own"===a.kind){const e=this.cooks.get(a.id);e&&(e.hidden=!t);const i=this.slots.get(Dt(a));i?.recipe&&(i.recipe={...i.recipe,saved:t}),this.reloadCookbook()}return this.emit(),ci({ref:a,tags:n})}catch(e){return s(),this.emit(),di(e)}})}async keepLink(e){let t;try{t=await this.api.recipeByUrl(e)}catch(e){return di(e)}const i=Mt(t.recipe.key),n=this.slot(i);return n.seq+=1,n.recipe=vi(i,t),n.state="ready",n.failure=null,n.at=Date.now(),this.enqueue(async()=>{try{const e=await this.keep(i),t=this.slots.get(Dt(Ct(e.id)));return!e.created&&t?.recipe?.sourceId&&this.slots.delete(Dt(Ct(e.id))),this.emit(),ci({id:e.id,key:i.key,created:e.created,tags:e.tags})}catch(e){return di(e)}})}undoLink(e,t){const i=Dt(Ct(t)),n=++this.taps;this.hearts.set(i,{saved:!1,tap:n}),this.emit();const s=()=>{this.hearts.get(i)?.tap===n&&this.hearts.delete(i)};return this.enqueue(async()=>{try{await this.api.unfavorite(e),await this.api.hide(t),s();const n=this.cooks.get(t);n&&(n.hidden=!0);const a=this.slots.get(i);return a?.recipe&&(a.recipe={...a.recipe,saved:!1}),this.reloadCookbook(),this.emit(),ci(void 0)}catch(e){return s(),this.reloadCookbook(),this.emit(),di(e)}})}slot(e){const t=Dt(e);let i=this.slots.get(t);if(i)this.slots.delete(t);else{i={ref:e,state:"idle",failure:null,at:0,seq:0,recipe:null,want:null,asked:null,timer:0};for(const e of[...this.slots.keys()].slice(0,Math.max(0,this.slots.size-12+1)))this.slots.delete(e)}return this.slots.set(t,i),i}recipe(e){const t=this.slots.get(Dt(this.resolve(e)));if(!t)return{state:"idle",failure:null,recipe:null,servings:null,busy:!1};const i=t.want??t.recipe?.servings??null;return{state:t.recipe?"ready":t.state,failure:t.failure,recipe:t.recipe,servings:i,busy:null!==t.want}}wantRecipe(e,t=null,i=!1){const n=this.resolve(e),s=this.slot(n);if("loading"===s.state)return void(i||null===t||t===s.asked||this.loadRecipe(s,t));const a=s.recipe;if(a&&"error"!==s.state){const e=i||!a.scalable?null:t??a.start,n=null===e||null!==s.want||a.servings===e;if(n&&Date.now()-s.at<ri)return;return void this.loadRecipe(s,n?s.want??(a.scalable?a.servings:null):e)}this.loadRecipe(s,t)}async loadRecipe(e,t){const i=++e.seq,n=e.ref;e.recipe||(e.state="loading",e.failure=null,e.asked=t,this.emit());try{const s="own"===n.kind?(e=>{const t=e.recipe,i=e.portions,n=Array.isArray(e.missing)?e.missing:[],s=new Set(n.map(hi)),a=!!i?.scalable;return{ref:Ct(e.kitchenowl_id),id:e.kitchenowl_id,title:t.title??"",photo:ui(t),url:t.url??"",sourceId:"",minutes:t.total_time??null,ingredients:(t.ingredients??[]).map(e=>bi(e,s)),steps:t.steps??[],tags:e.tags??t.tags??[],saved:!e.hidden,missing:n,servings:a?i?.servings??i?.start??null:t.servings??i?.base??null,base:i?.base??t.servings??null,start:i?.start??null,scalable:a}})(await this.api.ownRecipe(n.id,t??void 0)):vi(n,await this.api.hitRecipe(n.key));return i!==e.seq||(e.recipe=s,e.state="ready",e.failure=null,e.at=Date.now(),e.want=null,"hit"===n.kind&&s.saved&&null!==s.id&&this.adopt(n,s.id),this.emit()),ci(void 0)}catch(t){return i!==e.seq?ci(void 0):(e.failure=tt(t),e.recipe||(e.state="error"),e.want=null,this.emit(),{ok:!1,failure:e.failure})}}setRecipeServings(e,t,i){const n=this.slots.get(Dt(this.resolve(e)));n?.recipe?.scalable&&(n.want=t,n.seq+=1,window.clearTimeout(n.timer),n.timer=window.setTimeout(()=>{this.loadRecipe(n,t).then(e=>{e.ok||i(e.failure)})},250),this.emit())}recipeToList(e,t){const i=this.resolve(e);return this.enqueue(async()=>{try{const e="hit"===i.kind,n="hit"===i.kind?(await this.keep(i)).id:i.id,s=await this.api.recipeToList(n,t);return this.fill(this.openStock,()=>this.api.listOpen()),ci({added:s,kept:e})}catch(e){return di(e)}})}restoreMissing(e){return this.missing(e,()=>this.api.restore(e))}forgetMissing(e){return this.missing(e,()=>this.api.forget(e))}missing(e,t){return this.enqueue(async()=>{try{const i=await t(),n=this.slots.get(Dt(Ct(e)));return n&&await this.loadRecipe(n,n.want??(n.recipe?.scalable?n.recipe.servings:null)),ci({left:Array.isArray(i?.missing)?i.missing.length:0})}catch(e){return di(e)}})}async recipeForm(e){try{return ci(await this.api.recipeForm(e))}catch(e){return di(e)}}async uploadPhoto(e){try{return ci(await this.api.uploadPhoto(e))}catch(e){return di(e)}}showEdit(e,t,i){const n=t.photo?ui(i):void 0,s=Array.isArray(i.tags)?i.tags:t.tags;this.cookbook.data=this.cookbook.data.map(i=>{if(i.id!==e)return i;const a={...i};return void 0!==t.title&&(a.name=t.title),void 0!==t.time&&(a.minutes=t.time),void 0!==t.servings&&(a.yields=t.servings),t.ingredients&&(a.items=t.ingredients.map(e=>e.name)),s&&(a.tags=s),void 0!==n&&(a.photo=n),a.hay=gi(a.name,a.tags,a.items),a});const a=this.slots.get(Dt(Ct(e)));if(a?.recipe){const e={...a.recipe};void 0!==t.title&&(e.title=t.title),void 0!==t.time&&(e.minutes=t.time),t.steps&&(e.steps=t.steps),s&&(e.tags=s),void 0!==n&&(e.photo=n),a.recipe=e}this.emit()}rereadRecipe(e){this.reloadCookbook(),this.fill(this.tagsStock,()=>this.api.tags());const t=this.slots.get(Dt(Ct(e)));t&&(window.clearTimeout(t.timer),this.loadRecipe(t,t.want??(t.recipe?.scalable?t.recipe.servings:null))),this.loadMain()}updateRecipe(e,t,i){return this.enqueue(async()=>{try{const n=await this.api.updateRecipe(e,t,i);return this.showEdit(e,i,n),this.rereadRecipe(e),ci(n)}catch(e){return di(e)}})}createRecipe(e,t){return this.enqueue(async()=>{try{const i=await this.api.createRecipe(e,t);return this.rereadRecipe(i.kitchenowl_id),ci(i)}catch(e){return di(e)}})}undoUpdate(e,t){return this.enqueue(async()=>{try{const i=await this.api.undoUpdate(t);return this.rereadRecipe(e),ci(i)}catch(t){return this.rereadRecipe(e),di(t)}})}get shopState(){return this.shopLoad}get shopFailure(){return this.shopFail}get shopBusyReading(){return this.shopReading>0}get shop(){if(!this.shopBase)return null;if(!this.shopShown){const e=this.shopBase,t={...e,items:e.items.map(e=>({...e,from:[...e.from]})),done:e.done.map(e=>({...e})),groups:e.groups.map(e=>({...e,dates:[...e.dates]})),departments:[...e.departments]};for(const e of this.shopOps)e.apply(t);this.shopShown=t}return this.shopShown}get picnicSetUp(){const e=this.shop?.picnic;return!!e&&"not_set_up"!==e.reason_code}shopPending(e){return this.shopBusy.has(e)}shopChanged(){this.shopShown=null,this.emit()}async loadShop(e){const t=++this.shopReads,i=this.shopMarks;this.shopReading+=1,this.shopAt=Date.now(),this.shopBase||(this.shopLoad="loading"),this.emit();try{const n=await this.api.shopping(e);if(t!==this.shopReads)return ci(void 0);this.shopBase={picnic:n.picnic??{available:!1,search:!1,reason:null,reason_code:"not_set_up"},items:n.items??[],departments:n.departments??[],done:n.done??[],done_days:n.done_days??3,groups:n.groups??[]};for(const e of this.shopBase.items)this.shopSeen.set(e.item_id,e);return this.shopLoad="ready",this.shopFail=null,this.shopAt=Date.now(),this.shopOps=this.shopOps.filter(e=>null===e.doneAt||e.doneAt>i),this.shopChanged(),ci(void 0)}catch(i){const n=tt(i);return t!==this.shopReads||(this.shopFail=n,this.shopTidyAsked=e,this.shopBase||(this.shopLoad="error"),this.emit()),{ok:!1,failure:n}}finally{this.shopReading-=1,this.emit()}}retryShop(){this.loadShop(this.shopTidyAsked)}watchShop(){this.shopWatchers+=1,1===this.shopWatchers&&(this.shopTick=window.setInterval(()=>{"visible"!==document.visibilityState||this.shopReading||this.shopHolds>0||this.shopOps.some(e=>null===e.doneAt)||"ready"===this.shopLoad&&Date.now()-this.shopAt>=2e4&&this.loadShop(!1)},1e3));let e=!0;return()=>{e&&(e=!1,this.shopWatchers-=1,0===this.shopWatchers&&window.clearInterval(this.shopTick))}}holdShopPoll(){this.shopHolds+=1;let e=!0;return()=>{e&&(e=!1,this.shopHolds-=1)}}shopAfterChange(){this.openStock.at=0,window.clearTimeout(this.shopQuiet),this.shopQuiet=window.setTimeout(()=>{this.shopOps.some(e=>null===e.doneAt)?this.shopAfterChange():this.loadShop(!1)},700)}shopRun(e,t,i){const n=e?{apply:e,doneAt:null}:null;n&&(this.shopOps.push(n),this.shopChanged());const s=this.shopQueue.then(async()=>{try{const e=await t(),s=i?.(e)??null;n&&(this.shopOps=this.shopOps.filter(e=>e!==n));const a={apply:s??n?.apply??(()=>{}),doneAt:++this.shopMarks};return this.shopOps.push(a),this.shopChanged(),this.shopAfterChange(),ci(e)}catch(e){return n&&(this.shopOps=this.shopOps.filter(e=>e!==n),this.shopChanged()),this.shopAfterChange(),di(e)}});return this.shopQueue=s.catch(()=>{}),s}shopOnce(e,t){return this.shopBusy.has(e)?null:(this.shopBusy.add(e),this.emit(),t().finally(()=>{this.shopBusy.delete(e),this.emit()}))}static upsert(e,t){const i=e.items.findIndex(e=>e.item_id===t.item_id);i>=0?e.items[i]={...t,from:[...t.from]}:e.items.push({...t,from:[...t.from]}),e.done=e.done.filter(e=>e.item_id!==t.item_id)}shopCheck(e){const t=e.item_id;this.shopSeen.set(t,e);const i={item_id:t,name:e.name,description:e.description,department:e.department,at:(new Date).toISOString()};return this.shopOnce(t,()=>this.shopRun(e=>{e.items=e.items.filter(e=>e.item_id!==t),e.done.some(e=>e.item_id===t)||e.done.unshift({...i})},()=>this.api.shopCheck(t)))}shopUncheck(e){const t=e.item_id,i=this.shopSeen.get(t),n=i?{...i,description:e.description,sent_at:null,sent_uncertain:!1}:{item_id:t,name:e.name,description:e.description,product:null,amount:1,skip:!1,sent_at:null,sent_uncertain:!1,cart_hint:null,rest:null,exact:null,small:null,small_amount:0,department:e.department,from:[],free:!0,group:"free",buyer:"self"};return this.shopOnce(t,()=>this.shopRun(e=>{e.done=e.done.filter(e=>e.item_id!==t),e.items.some(e=>e.item_id===t)||e.items.push({...n,from:[...n.from]})},()=>this.api.shopUncheck(t)))}shopAdd(e,t){return this.shopRun(null,()=>this.api.shopAdd(e,t),e=>t=>yi.upsert(t,e.item))}shopUpdate(e,t,i=e.description){const n=e.item_id;return this.shopOnce(n,async()=>{const e=await this.shopRun(e=>{const i=e.items.find(e=>e.item_id===n);i&&(i.description=t)},()=>this.api.shopUpdate(n,t,i),e=>t=>yi.upsert(t,e.item));return e.ok||"entry_changed"!==e.failure.code||this.loadShop(!1),e})}shopRemove(e){const t=e.item_id;return this.shopSeen.set(t,e),this.shopOnce(t,async()=>{const i=await this.shopRun(e=>{e.items=e.items.filter(e=>e.item_id!==t)},()=>this.api.shopRemove(t,e.description));return i.ok||"entry_changed"!==i.failure.code||this.loadShop(!1),i.ok?ci({token:i.value.undo_token}):i})}shopUndo(e,t){return this.shopRun(null,async()=>{try{return await this.api.shopUndo(e)}catch(e){throw"entry_changed"===tt(e).code&&this.loadShop(!1),e}},e=>i=>{e.item?yi.upsert(i,e.item):i.items=i.items.filter(e=>e.item_id!==t)})}setBuyer(e,t){return this.shopRun(i=>{for(const n of i.groups)n.key===e&&(n.buyer=t);if("not_set_up"!==i.picnic.reason_code)for(const n of i.items)n.group===e&&(n.buyer=n.skip?"self":t)},()=>this.api.setBuyer(e,t))}setDepartment(e,t){const i=hi(e.name);return this.shopRun(e=>{for(const n of e.items)hi(n.name)===i&&(n.department=t)},()=>this.api.setDepartment(e.item_id,e.name,t))}picnicUndo(e,t=!0){const i=e.item_id;return this.shopOnce(i,async()=>{const e=await this.shopRun(e=>{const t=e.items.find(e=>e.item_id===i);t&&(t.sent_at=null,t.sent_uncertain=!1)},()=>this.api.picnicUndo(i,t));return e.ok||this.loadShop(!1),e})}needIdeas(e=!1){const t=this.ideasStock;"loading"!==t.state&&("ready"!==t.state||e&&Date.now()-t.at>=ri)&&this.fill(t,this.readIdeas)}async otherIdeas(){this.ideasBusy||(this.ideasBusy=!0,this.emit(),await this.fill(this.ideasStock,this.readIdeas),this.ideasBusy=!1,this.emit())}get ideas(){return this.ideasStock.data.list}get ideasFromSites(){return this.ideasStock.data.fromSites}get ideasState(){return this.ideasStock.state}get listOpen(){return this.openStock.data}needSources(){this.need(this.sourcesStock,()=>this.api.sources())}sourceName(e){return this.sourcesStock.data.find(t=>t.id===e)?.name??""}get canSearch(){return"ready"!==this.sourcesStock.state||this.sourcesStock.data.some(e=>e.enabled&&e.searchable)}}const wi=new yi(new class{planRange(e,t){return Ht("eatfresh/planner/range",{...e?{start:e}:{},weeks:t})}async planAdd(e,t,i){await Ht("eatfresh/planner/add",{kitchenowl_id:e,date:t,...null!=i?{servings:i}:{}})}async planRemove(e,t){await Ht("eatfresh/planner/remove",{kitchenowl_id:e,...t?{date:t}:{}})}async planMove(e,t,i){await Ht("eatfresh/planner/move",{kitchenowl_id:e,from_date:t,to_date:i})}async planServings(e,t,i){await Ht("eatfresh/planner/set_servings",{kitchenowl_id:e,date:t,servings:i})}async planNote(e,t){await Ht("eatfresh/planner/note",{date:e,text:t})}planToList(e){return Ht("eatfresh/planner/shopping_list",{entries:e})}async cookbook(){return(await Ht("eatfresh/collection",{include_hidden:!0})).recipes??[]}ownRecipe(e,t){return Ht("eatfresh/collection/recipe",{kitchenowl_id:e,...null!=t?{servings:t}:{}})}hitRecipe(e){return Ht("eatfresh/recipe",{key:e})}recipeByUrl(e){return Ht("eatfresh/recipe",{url:e})}favorite(e){return Ht("eatfresh/favorite",{key:e})}async unfavorite(e){await Ht("eatfresh/unfavorite",{key:e})}async hide(e){await Ht("eatfresh/collection/hide",{kitchenowl_id:e})}async unhide(e){await Ht("eatfresh/collection/unhide",{kitchenowl_id:e})}restore(e){return Ht("eatfresh/collection/restore",{kitchenowl_id:e})}forget(e){return Ht("eatfresh/collection/forget",{kitchenowl_id:e})}async tags(){const e=await Ht("eatfresh/tags");return{categories:e.categories??[],tags:e.tags??[]}}async setTags(e,t){return(await Ht("eatfresh/collection/set_tags",{kitchenowl_id:e,tags:t})).tags??t}recipeForm(e){return Ht("eatfresh/collection/recipe_form",{kitchenowl_id:e})}updateRecipe(e,t,i){return Ht("eatfresh/collection/update",{kitchenowl_id:e,revision:t,...i})}createRecipe(e,t){return Ht("eatfresh/collection/create",{request_id:e,...t})}undoUpdate(e){return Ht("eatfresh/collection/undo_update",{undo_token:e})}async uploadPhoto(e){const t=Pe.hass;if(!t?.fetchWithAuth)throw{code:"offline"};let i;try{i=await t.fetchWithAuth("/api/eatfresh/photo",{method:"POST",body:e,headers:{"Content-Type":e.type||"image/jpeg"}})}catch{throw{code:"offline"}}if(i.ok)return await i.json();if(408===i.status)throw{code:"photo_timeout"};let n="";try{n=String((await i.json()).code??"")}catch{}throw{code:n||Kt[i.status]||"photo_failed"}}async recipeToList(e,t){return(await Ht("eatfresh/shopping_list/add",{kitchenowl_ids:[e],...null!=t?{servings:t}:{}})).added??0}search(e){return Ht("eatfresh/search",{query:e})}suggestions(e){return Ht("eatfresh/suggestions",{count:e})}async sources(){return(await Ht("eatfresh/sources")).sources??[]}async listOpen(){return(await Ht("eatfresh/shopping/summary")).open??0}shopping(e){return Ht("eatfresh/shopping",{tidy:e})}shopAdd(e,t){return Ht("eatfresh/shopping/add",{text:e,request_id:t})}shopUpdate(e,t,i){return Ht("eatfresh/shopping/update",{item_id:e,description:t,expect:i})}shopRemove(e,t){return Ht("eatfresh/shopping/remove",{item_id:e,expect:t})}shopUndo(e){return Ht("eatfresh/shopping/undo",{undo_token:e})}async setBuyer(e,t){await Ht("eatfresh/shopping/set_buyer",{group:e,buyer:t})}async shopCheck(e){await Ht("eatfresh/shopping/check",{item_id:e})}async shopUncheck(e){await Ht("eatfresh/shopping/uncheck",{item_id:e})}async setDepartment(e,t,i){await Ht("eatfresh/shopping/set_department",{item_id:e,name:t,department:i})}async picnicSearch(e,t,i){return(await Ht("eatfresh/picnic/search",{query:e,...t?{rest:t}:{},...i?{main_unit_quantity:i}:{}})).products??[]}async picnicMap(e,t,i){await Ht("eatfresh/picnic/map",{name:e,product:Zt(t),...null!=i?{amount:i}:{}})}async picnicMapSmall(e,t){await Ht("eatfresh/picnic/map_small",{name:e,product:t?Zt(t):null})}async picnicUnmap(e){await Ht("eatfresh/picnic/unmap",{name:e})}async picnicSkip(e,t){await Ht("eatfresh/picnic/skip",{name:e,skip:t})}picnicSend(e){return Ht("eatfresh/picnic/send",{items:e})}async picnicUndo(e,t=!0){await Ht("eatfresh/picnic/undo",t?{item_id:e}:{item_id:e,remove:!1})}});class xi{constructor(e,...t){this.host=e,this.off=[],this.sources=t,e.addController(this)}hostConnected(){this.off=this.sources.map(e=>e.subscribe(()=>this.host.requestUpdate()))}hostDisconnected(){for(const e of this.off)e();this.off=[]}}const $i=new class{constructor(){this.layout="phone",this.navTop=!1,this.menu=!1,this.sheet=null,this.toast=null,this.checked=new Map,this.listeners=new Set,this.timer=0,this.seq=0}followWidth(e){const t=e=>{if(e<=0)return;const t=e>=1100?"desk":e>=700?"tablet":"phone",i=e>=900;t===this.layout&&i===this.navTop||(this.layout=t,this.navTop=i,this.emit())};t(e.getBoundingClientRect().width),this.observer?.disconnect(),this.observer=new ResizeObserver(e=>t(e[e.length-1].contentRect.width)),this.observer.observe(e)}setMenu(e){e!==this.menu&&(this.menu=e,this.emit())}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}emit(){for(const e of this.listeners)e()}openSheet(e){this.sheet=e,this.emit()}closeSheet(){this.sheet&&(this.sheet=null,this.emit())}show(e,t){const i=this.toast;return window.clearTimeout(this.timer),this.toast={id:++this.seq,...e},this.timer=window.setTimeout(()=>this.hush(),t),this.emit(),i?.gone?.(),this.toast.id}say(e,t,i,n){return this.show({text:e,alert:!1,action:t,gone:i,more:n},n?9e3:t?6e3:3200)}amend(e,t,i){const n=this.toast;n&&n.id===e&&(this.toast={...n,text:t,more:i},i&&(window.clearTimeout(this.timer),this.timer=window.setTimeout(()=>this.hush(),9e3)),this.emit())}fail(e,t){return this.show({text:e,alert:!0,action:t},6e3)}hush(){window.clearTimeout(this.timer);const e=this.toast;e&&(this.toast=null,this.emit(),e.gone?.())}async act(e="action"){const t=this.toast,i=t?.[e];t&&i&&(window.clearTimeout(this.timer),this.toast=null,this.emit(),await i.run())}isChecked(e,t){return this.checked.get(e)?.has(t)??!1}toggleChecked(e,t){let i=this.checked.get(e);i||this.checked.set(e,i=new Set),i.has(t)?i.delete(t):i.add(t),this.emit()}moveChecked(e,t){const i=this.checked.get(e);i&&(this.checked.delete(e),this.checked.set(t,i))}},Si=e=>({label:We("undo"),run:e}),zi=e=>({label:We("retry"),run:e}),Ai=(e,t)=>({label:We("tags_title"),run:()=>$i.openSheet({kind:"tags",id:e,title:t})}),Pi=(e,t)=>it(t,e),Ei=e=>{const t=wi.today;return e===t||e===ot(t,1)?gt(e,t):e>t&&e<=ot(t,6)?ht(e):ft(e)};function Ti(e,t,i=null){const n=!(e.saved??wi.isSaved(e.ref)),s=wi.planAdd(e,t,i);$i.say(We(n?"planned_kept":"planned",{day:Ei(t)}),Si(async()=>{const e=await s;if(!e.ok)return;const i=await wi.planRemove({id:e.value.id,date:t});if(!i.ok)return void $i.fail(Pi("remove_failed",i.failure));if(!n||!e.value.created)return;const a=await wi.setSaved(Ct(e.value.id),!1);a.ok||$i.fail(Pi("unsave_failed",a.failure))})),s.then(n=>{n.ok||$i.fail(Pi("plan_failed",n.failure),zi(()=>Ti(e,t,i)))})}function Ri(e,t,i,n=!1){if(t===i)return;if(wi.entry({id:e.id,date:i}))return void $i.fail(We("err_already_planned"));const s=wi.planMove(e.id,t,i);$i.say(We("moved",{day:ft(i)}),n?void 0:Si(()=>Ri(e,i,t,!0))),s.then(t=>{if(!t.ok)if("plan_entry_lost"===t.failure.code){const t={ref:Ct(e.id),title:e.name,photo:e.photo,servings:e.servings};$i.fail(We("move_lost"),{label:We("plan_again"),run:()=>$i.openSheet({kind:"plan",dish:t})})}else $i.fail("not_found"===t.failure.code?We("move_gone"):Pi("move_failed",t.failure))})}function Ci(e){return e.length?wi.planToList(e).then(t=>{if(!t.ok)return void $i.fail(Pi("listed_failed",t.failure),zi(()=>Ci(e)));const{done:i,failed:n}=t.value;if(!n.length)return void $i.say(Be("listed",i.length));const s=zi(()=>Ci(n.map(({id:e,date:t})=>({id:e,date:t}))));if(!i.length)return void $i.fail(Pi("listed_failed",n[0].failure),s);const a=1===n.length?wi.entry(n[0])?.name:void 0,o={done:i.length,total:e.length};$i.fail(a?We("listed_part_named",{...o,name:Et(a)}):Be("listed_part",n.length,o),s)}):Promise.resolve()}function Mi(e,t=""){const i=wi.isSaved(e),n=wi.setSaved(e,!i),s=Si(async()=>{const e=await n;if(!e.ok)return;const t=await wi.setSaved(e.value.ref,i);t.ok||$i.fail(Pi(i?"save_failed":"unsave_failed",t.failure))}),a=$i.say(We(i?"unsaved":"saved"),s);n.then(e=>{if(!e.ok)return void $i.fail(Pi(i?"unsave_failed":"save_failed",e.failure));const{ref:n,tags:s}=e.value;!i&&s&&"own"===n.kind&&$i.amend(a,s.length?We("saved_tags",{tags:s.join(", ")}):We("saved_no_tags"),Ai(n.id,t))})}function Di(e,t,i){const n=wi.setTags(e,t);$i.say(We("tags_saved"),Si(async()=>{if(!(await n).ok)return;const t=await wi.setTags(e,i);t.ok||$i.fail(Pi("tags_failed",t.failure))})),n.then(n=>{n.ok||$i.fail(Pi("tags_failed",n.failure),zi(()=>Di(e,t,i)))})}const Fi=e=>e.length<2?e[0]??"":`${e.slice(0,-1).join(", ")} ${We("and_word")} ${e[e.length-1]}`;function qi(e,t){const i=[...new Set(e.filter(e=>"source_blocked"===e.code).map(e=>t(e.source)||e.source))],n=[...new Set(e.filter(e=>"source_blocked"!==e.code).map(e=>t(e.source)||e.source))],s=[n.length?Be("site_down",n.length,{sites:Fi(n)}):"",i.length?Be("site_blocked",i.length,{sites:Fi(i)}):""].filter(Boolean);return s.length?`${s.join(", ")}.`:""}async function Ni(e,t){const i=await wi.recipeToList(e,t);if(!i.ok)return void $i.fail(Pi("listed_failed",i.failure),zi(()=>Ni(e,t)));const{added:n,kept:s}=i.value,a=n>0?Be("items_listed",n):We("items_listed_none");$i.say(s?`${a}. ${We("kept_too")}`:a)}let Li=class extends ce{constructor(){super(...arguments),this.value=3,this.min=1,this.max=99,this.label="",this.unit="",this.less="",this.more="",this.disabled=!1}static{this.styles=[Re,o`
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
      
      .stepper.off {
        border-color: color-mix(in srgb, var(--ef-ink) 40%, transparent);
      }
      .stepper.off button[disabled] {
        opacity: 0.4;
      }
      output {
        min-width: 34px;
        padding: 0 4px;
        text-align: center;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
    `]}set(e){const t=Math.min(this.max,Math.max(this.min,e));t!==this.value&&(this.value=t,this.dispatchEvent(new CustomEvent("change",{detail:t})))}render(){return j`<div class="stepper ${this.disabled?"off":""}" role="group" aria-label=${this.label||We("servings_label")}>
      <button aria-label=${this.less||We("servings_less")} ?disabled=${this.disabled||this.value<=this.min} @click=${()=>this.set(this.value-1)}>${Te("minus")}</button>
      <output aria-live="polite">${this.value}${this.unit?j` ${this.unit}`:Z}</output>
      <button aria-label=${this.more||We("servings_more")} ?disabled=${this.disabled||this.value>=this.max} @click=${()=>this.set(this.value+1)}>${Te("plus")}</button>
    </div>`}};e([Se({type:Number})],Li.prototype,"value",void 0),e([Se({type:Number})],Li.prototype,"min",void 0),e([Se({type:Number})],Li.prototype,"max",void 0),e([Se()],Li.prototype,"label",void 0),e([Se()],Li.prototype,"unit",void 0),e([Se()],Li.prototype,"less",void 0),e([Se()],Li.prototype,"more",void 0),e([Se({type:Boolean})],Li.prototype,"disabled",void 0),Li=e([Ve("efa-stepper")],Li);let Ui=class extends ce{constructor(){super(...arguments),this.options=[],this.value="",this.label="",this.disabled=!1}static{this.styles=[Re,o`
      .seg {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
        border: 2px solid var(--ef-ink);
        border-radius: 10px;
      }
      button {
        min-height: 44px;
        min-width: 0;
        padding: 4px 10px;
        display: grid;
        place-items: center;
        text-align: center;
        font-size: 15px;
        font-weight: 650;
        line-height: 1.2;
        transition: background-color 0.15s, color 0.15s;
      }
      button + button {
        border-left: 2px solid var(--ef-ink);
      }
      button:first-child {
        border-radius: 7px 0 0 7px;
      }
      button:last-child {
        border-radius: 0 7px 7px 0;
      }
      @media (hover: hover) {
        button:hover:not([aria-pressed="true"]):not([disabled]) {
          background: color-mix(in srgb, var(--ef-ink) 9%, transparent);
        }
      }
      button[aria-pressed="true"] {
        background: var(--ef-ink);
        color: var(--ef-card);
      }
      button[disabled] {
        cursor: default;
      }
    `]}pick(e){e===this.value||this.disabled||(this.value=e,this.dispatchEvent(new CustomEvent("change",{detail:e})))}render(){return j`<div class="seg" role="group" aria-label=${this.label}>
      ${this.options.map(e=>j`<button aria-pressed=${e.value===this.value?"true":"false"} ?disabled=${this.disabled} @click=${()=>this.pick(e.value)}>${e.label}</button>`)}
    </div>`}};e([Se({attribute:!1})],Ui.prototype,"options",void 0),e([Se()],Ui.prototype,"value",void 0),e([Se()],Ui.prototype,"label",void 0),e([Se({type:Boolean})],Ui.prototype,"disabled",void 0),Ui=e([Ve("efa-segmented")],Ui);let Ii=class extends ce{constructor(){super(),this.options=[],this.value="",this.label="",this.fit=!1,this.scrolling=!1,this.ground=!1,this.panel=null,new xi(this,$i)}updated(){this.scrolling&&this.reveal();for(const e of this.renderRoot.querySelectorAll("[role=tab]")){if(!("ariaControlsElements"in e))return;e.ariaControlsElements="true"===e.getAttribute("aria-selected")&&this.panel?[this.panel]:null}}static{this.styles=[Re,Me,o`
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
      
      .scroll .tabs {
        display: flex;
        align-items: flex-end;
        overflow-x: auto;
        overscroll-behavior-x: contain;
        scrollbar-width: none;
        margin: 0 calc(-1 * var(--ef-gr)) 0 calc(-1 * var(--ef-gl));
        padding: 6px var(--ef-gr) 0 var(--ef-gl);
        min-height: calc(var(--tab-on-h) + 6px);
      }
      .scroll .tabs::-webkit-scrollbar {
        display: none;
      }
      .scroll .tab,
      .tablet .scroll .tab,
      .desk .scroll .tab {
        flex: none;
        min-width: 0;
        padding: 0 14px;
        gap: 8px;
      }
      .ground .tab {
        background: var(--ef-linen);
        color: var(--ef-on-linen);
      }
      .ground .tab.on {
        background: var(--ef-red);
        color: var(--ef-on-red);
      }
      .ground .tab:focus-visible {
        outline-color: var(--ef-ink);
      }
      .ground .tab.aside:not(.on) {
        background: transparent;
        color: var(--ef-ink);
        border: 2px dashed var(--ef-ink-2);
        border-bottom: 0;
      }
    `]}reveal(){const e=this.renderRoot.querySelector(".tabs"),t=e?.querySelector(".tab.on");if(!e||!t)return;const i=e.getBoundingClientRect(),n=t.getBoundingClientRect();n.left<i.left+16?e.scrollLeft-=i.left+16-n.left:n.right>i.right-16&&(e.scrollLeft+=n.right-(i.right-16))}pick(e){e!==this.value&&(this.value=e,this.dispatchEvent(new CustomEvent("change",{detail:e})))}onKey(e){const t=this.options.length,i=this.options.findIndex(e=>e.value===this.value);let n=i;if("ArrowRight"===e.key)n=(i+1)%t;else if("ArrowLeft"===e.key)n=(i-1+t)%t;else if("Home"===e.key)n=0;else{if("End"!==e.key)return;n=t-1}e.preventDefault(),this.pick(this.options[n].value),this.updateComplete.then(()=>this.renderRoot.querySelector('[aria-selected="true"]')?.focus())}render(){const e=!this.scrolling&&this.options.some(e=>e.sub);return j`<div class="${$i.layout} ${this.fit?"fit":""} ${this.scrolling?"scroll":""} ${this.ground?"ground":""}">
      <div class="tabs ${e?"two":""}">
        <div role="tablist" aria-label=${this.label} @keydown=${this.onKey}>
          ${this.options.map(e=>{const t=e.value===this.value;return j`<button role="tab" class="tab ${t?"on":""} ${e.aside?"aside":""}" aria-selected=${t?"true":"false"} tabindex=${t?"0":"-1"} @click=${()=>this.pick(e.value)}>
              <span>${e.label}</span> ${e.sub?j`<span class="sub">${e.sub}</span>`:Z}
            </button>`})}
        </div>
        <slot></slot>
      </div>
    </div>`}};e([Se({attribute:!1})],Ii.prototype,"options",void 0),e([Se()],Ii.prototype,"value",void 0),e([Se()],Ii.prototype,"label",void 0),e([Se({type:Boolean})],Ii.prototype,"fit",void 0),e([Se({type:Boolean})],Ii.prototype,"scrolling",void 0),e([Se({type:Boolean})],Ii.prototype,"ground",void 0),e([Se({attribute:!1})],Ii.prototype,"panel",void 0),Ii=e([Ve("efa-tabs")],Ii);const Oi=o`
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
`;let Wi=class extends ce{constructor(){super(),this.recipe=0,this.date="",new xi(this,wi)}static{this.styles=[Re,Ce,Oi]}disconnectedCallback(){super.disconnectedCallback(),wi.flushPlanServings()}updated(){wi.entry({id:this.recipe,date:this.date})||$i.closeSheet()}render(){const e={id:this.recipe,date:this.date},t=wi.entry(e);if(!t)return j``;const i=wi.day(this.date).note,n=this.date;return j`
      ${null===t.servings?Z:j`<div class="line">
            <span>${We("servings_label")}</span>
            <efa-stepper
              .value=${t.servings}
              .min=${1}
              .max=${99}
              @change=${i=>{const n=t.onList;wi.setPlanServings(e,i.detail,e=>{e?$i.fail(Pi("entry_servings_failed",e)):n&&$i.say(We("entry_servings_listed"))})}}
            ></efa-stepper>
          </div>`}
      <button class="act" @click=${()=>$i.openSheet({kind:"plan",dish:{ref:Ct(t.id),title:t.name,photo:t.photo,servings:t.servings},move:e})}>${Te("move")} ${We("entry_move")}</button>
      <button class="act" @click=${()=>$i.openSheet({kind:"note",date:n})}>${Te("note")} ${We(i?"note_change":"entry_note")}</button>
      <button class="act" @click=${()=>$i.openSheet({kind:"pick",date:n})}>${Te("plus")} ${We("entry_more_dish")}</button>
      <button
        class="act danger"
        @click=${()=>{wi.flushPlanServings(),$i.closeSheet(),function(e,t){const i=wi.holdRemove(e.id,t);$i.say(We("removed"),Si(i.cancel),()=>{i.commit().then(e=>{e.ok||$i.fail(Pi("remove_failed",e.failure))})})}(t,n)}}
      >
        ${Te("trash")} ${We("entry_remove")}
      </button>
    `}};e([Se({type:Number})],Wi.prototype,"recipe",void 0),e([Se()],Wi.prototype,"date",void 0),Wi=e([Ve("efa-sheet-entry")],Wi);const Bi=e=>{const t=e.note?`(${e.note})`:"";if(null!==e.amount||e.unit){const s=(i=e.amount,n=e.unit,[null===i?"":wt(i),n?$t(n,i??1):""].filter(Boolean).join(" "));return null===e.amount&&s.length>8?{qty:"",note:[s,t].filter(Boolean).join(" ")}:{qty:s,note:t}}var i,n;const s=At(e.desc);return{qty:s.qty,note:[s.note,t].filter(Boolean).join(" ")}};let ji=class extends ce{constructor(){super(),this.lines=[],this.of="",this.large=!1,this.busy=!1,new xi(this,$i)}static{this.styles=[Re,Ce,o`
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
    `]}render(){return j`<ul aria-busy=${this.busy?"true":"false"}>
      ${this.lines.map((e,t)=>{const i=`${t}:${e.name}`,n=$i.isChecked(this.of,i),{qty:s,note:a}=Bi(e);return j`<li>
          <button role="checkbox" aria-checked=${n?"true":"false"} class=${n?"on":""} @click=${()=>$i.toggleChecked(this.of,i)}>
            <span class="box">${n?Te("check","s"):Z}</span>
            <span class="q">${s}</span>
            <span class="n"
              >${e.name}${a?j` <span class="note">${a}</span>`:Z}${e.roundedFrom?j` <span class="note calc">(${We("calculated",{n:St(e.roundedFrom)})})</span>`:Z}${e.missing?j`<span class="gone">${We("missing_mark")}</span>`:Z}</span
            >
          </button>
        </li>`})}
    </ul>`}};e([Se({attribute:!1})],ji.prototype,"lines",void 0),e([Se()],ji.prototype,"of",void 0),e([Se({type:Boolean,reflect:!0})],ji.prototype,"large",void 0),e([Se({type:Boolean,reflect:!0})],ji.prototype,"busy",void 0),ji=e([Ve("efa-ingredients")],ji);let Hi=class extends ce{constructor(){super(),new xi(this,wi)}static{this.styles=[Re]}render(){const e=wi.recipe(this.ref);return e.recipe?j`<efa-ingredients large .lines=${e.recipe.ingredients} of=${Dt(wi.resolve(this.ref))} ?busy=${e.busy}></efa-ingredients>`:j``}};e([Se({attribute:!1})],Hi.prototype,"ref",void 0),Hi=e([Ve("efa-sheet-ingredients")],Hi);let Ki=class extends ce{constructor(){super(...arguments),this.leave=()=>{}}static{this.styles=[Re,Ce,Oi]}render(){return j`<div class="stack">
      <button class="btn primary block" @click=${()=>$i.closeSheet()}>${We("leave_stay")}</button>
      <button class="btn quiet danger block" @click=${()=>this.leave()}>${We("leave_go")}</button>
    </div>`}};e([Se({attribute:!1})],Ki.prototype,"leave",void 0),Ki=e([Ve("efa-sheet-leave")],Ki);const Zi={source_error:"err_source",source_blocked:"err_blocked",not_found:"link_no_recipe",invalid_format:"link_invalid"},Vi=e=>Zi[e.code]?We(Zi[e.code]):it(e,"link_keep_failed");let Gi=class extends ce{constructor(){super(...arguments),this.busy=!1,this.error=""}static{this.styles=[Re,Ce,Oi,o`
      .sec {
        display: block;
      }
      .own {
        margin-top: 22px;
        border-bottom: 1px solid var(--ef-rule);
      }
      .own .txt {
        text-align: left;
      }
      .own .t {
        font-family: var(--ef-font);
        font-stretch: 100%;
        font-weight: 600;
      }
      
      .own .meta {
        font-weight: 400;
      }
      .own > .ic:last-child {
        color: var(--ef-ink-2);
      }
    `]}firstUpdated(){setTimeout(()=>this.input?.focus(),0)}async fetch(e){if(e.preventDefault(),this.busy)return;const t=this.input.value.trim(),i=/^[a-z][a-z0-9+.-]*:/i.test(n=t)||!/^[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/.test(n)?n:`https://${n}`;var n;if(this.error=t?Tt(i)?"":We("link_invalid"):We("link_empty"),this.error)return void this.input.focus();this.busy=!0;const s=await wi.keepLink(i);this.busy=!1;const a=this.isConnected&&"link"===$i.sheet?.kind;if(!s.ok)return void(a?(this.error=Vi(s.failure),this.updateComplete.then(()=>this.input?.focus())):$i.fail(Vi(s.failure)));const o=wi.recipe(Ct(s.value.id)).recipe?.title??wi.cook(s.value.id)?.name??"";a&&($i.closeSheet(),Bt.go({name:"rezept",ref:Ct(s.value.id)})),function(e,t){const i=e.created?e.tags.length?We("link_saved",{tags:e.tags.join(", ")}):We("link_saved_none"):We("link_known"),n=e.created?Si(async()=>{const t=await wi.undoLink(e.key,e.id);t.ok?$i.say(We("link_undone")):$i.fail(Pi("link_undo_failed",t.failure))}):void 0;$i.say(i,n,void 0,Ai(e.id,t))}(s.value,o)}render(){return j`<form novalidate @submit=${this.fetch}>
      <label class="sec" for="link-url">${We("link_sec")}</label>
      <label class="input ${this.error?"bad":""}" for="link-url">
        ${Te("link")}
        <input
          id="link-url"
          type="url"
          inputmode="url"
          placeholder=${We("link_placeholder")}
          aria-invalid=${this.error?"true":"false"}
          aria-describedby=${this.error?"link-error":Z}
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          enterkeyhint="go"
          ?disabled=${this.busy}
          @input=${()=>this.error=""}
        />
      </label>
      ${this.error?j`<p class="error" id="link-error" role="alert">${Te("x","s")}<span>${this.error}</span></p>`:Z}
      <div class="stack">
        <button class="btn primary block" type="submit" ?disabled=${this.busy}>${this.busy?We("link_busy"):We("link_go")}</button>
        <p class="hint">${We("link_hint")}</p>
      </div>
      <button
        type="button"
        class="act own"
        ?disabled=${this.busy}
        @click=${()=>{$i.closeSheet(),Bt.go({name:"neu"})}}
      >
        ${Te("note")}
        <span class="txt"><span class="t">${We("write_own")}</span><span class="meta">${We("write_own_hint")}</span></span>
        ${Te("right")}
      </button>
    </form>`}};var Yi;e([ze()],Gi.prototype,"busy",void 0),e([ze()],Gi.prototype,"error",void 0),e([Ae("input")],Gi.prototype,"input",void 0),Gi=e([Ve("efa-sheet-link")],Gi);const Ji=120,Qi=e=>[...e].length;let Xi=class extends ce{static{Yi=this}constructor(){super(),this.date="",this.text=null,this.busy=!1,this.error="",new xi(this,wi)}static{this.styles=[Re,Ce,Oi,o`
      .count {
        text-align: right;
        font-size: 14px;
        color: var(--ef-ink-2);
        margin-top: 6px;
        font-variant-numeric: tabular-nums;
      }
    `]}firstUpdated(){queueMicrotask(()=>this.input?.focus())}get had(){return wi.day(this.date).note}get open(){const e=$i.sheet;return this.isConnected&&"note"===e?.kind&&e.date===this.date}async write(e,t){if(this.busy)return;this.busy=!0,this.error="";const i=this.date,n=await wi.planNote(i,e);this.busy=!1,n.ok?(this.open&&$i.closeSheet(),Yi.told(i,e,t)):this.open?this.error=Pi("note_failed",n.failure):$i.fail(Pi("note_failed",n.failure),{label:We("retry"),run:()=>Yi.send(i,e,t)})}static async send(e,t,i){const n=await wi.planNote(e,t);n.ok?Yi.told(e,t,i):$i.fail(Pi("note_failed",n.failure),{label:We("retry"),run:()=>Yi.send(e,t,i)})}static told(e,t,i){t?$i.say(We("note_saved")):$i.say(We("note_deleted"),{label:We("undo"),run:async()=>{const t=await wi.planNote(e,i);t.ok?$i.say(We("note_saved")):$i.fail(Pi("note_failed",t.failure))}})}save(e){e.preventDefault();const t=this.had,i=(e=>e.replace(/[\u0000-\u001f\u007f\u0085\u2028\u2029]/g," ").replace(/\s+/g," ").trim())(this.text??t);i===t?$i.closeSheet():Qi(i)<=Ji&&this.write(i,t)}render(){const e=this.had,t=this.text??e;return j`<form @submit=${this.save}>
      <label class="input ${this.error?"bad":""}">
        <input
          id="note-text"
          type="text"
          placeholder=${We("note_placeholder")}
          aria-label=${We("note_word")}
          aria-describedby=${this.error?"note-error":Z}
          autocomplete="off"
          enterkeyhint="done"
          ?disabled=${this.busy}
          .value=${t}
          @input=${e=>{const t=e.target,i=[...t.value];i.length>Ji&&(t.value=i.slice(0,Ji).join("")),this.text=t.value,this.error=""}}
        />
      </label>
      ${this.error?j`<p class="error" id="note-error" role="alert">${Te("x","s")}<span>${this.error}</span></p>`:Z}
      <p class="count">${We("note_count",{n:Qi(t),max:Ji})}</p>
      <div class="stack">
        <button class="btn primary block" type="submit" ?disabled=${this.busy}>${this.busy?We("saving"):We("save")}</button>
        ${e?j`<button class="btn quiet danger block" type="button" ?disabled=${this.busy} @click=${()=>this.write("",e)}>${We("note_delete")}</button>`:Z}
      </div>
    </form>`}};e([Se()],Xi.prototype,"date",void 0),e([ze()],Xi.prototype,"text",void 0),e([ze()],Xi.prototype,"busy",void 0),e([ze()],Xi.prototype,"error",void 0),e([Ae("input")],Xi.prototype,"input",void 0),Xi=Yi=e([Ve("efa-sheet-note")],Xi);const en=(e,t,i)=>j`<div class="card msg" role="alert">
    <h2 class="t2">${it(e,t)}</h2>
    <button class="btn secondary" @click=${i}>${We("retry")}</button>
  </div>`,tn=()=>j`<span class="sr" role="status">${We("loading")}</span>`,nn=new Set;let sn=!1;const an=new Set([..."und oder mit ohne in im auf an am aus von vom zu zum zur für dazu nach bei".split(" "),..."and or with without on of the to for from".split(" "),..."à la al alla e con &".split(" ")]);let on=class extends ce{constructor(){super(...arguments),this.text="",this.lines=2,this.reserve=!1,this.drop=!1,this.fitted="",this.units=[]}static{this.styles=o`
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
  `}connectedCallback(){super.connectedCallback(),(()=>{if(sn||!document.fonts)return;sn=!0;const e=()=>{for(const e of nn)e.refit(!0)};document.fonts.addEventListener("loadingdone",e),document.fonts.ready.then(e)})(),nn.add(this),this.observer=new ResizeObserver(()=>this.refit()),this.observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),nn.delete(this),this.observer?.disconnect()}updated(){this.style.setProperty("--n",String(this.lines)),this.refit(!0)}refit(e=!1){const t=this.renderRoot.querySelector(".box"),i=this.clientWidth;if(!t||i<=0)return;const n=`${i}|${this.lines}|${this.text}`;if(!e&&n===this.fitted)return;this.fitted=n;const s=[...t.querySelectorAll(".w")],a=e=>(s.forEach((t,i)=>{t.hidden=i>=e,t.classList.toggle("last",e<s.length&&i===e-1)}),this.scrollHeight<=this.clientHeight+1);if(a(s.length))return;let o=1,r=s.length-1;for(;o<r;){const e=Math.ceil((o+r)/2);a(e)?o=e:r=e-1}for(;o>1&&an.has(this.units[o-1]?.core.toLowerCase()??"");)o-=1;o=Math.min(o,s.length),a(o)||(this.drop?a(0):s[o-1]?.classList.remove("last"))}render(){return this.units=(e=>{const t=[];return e.split(/\s+/).filter(Boolean).forEach((e,i)=>{(e.match(/[^-]+-*|-+/g)??[e]).forEach((e,n)=>{const s=/^(.+?)([-,;:]+)$/.exec(e);t.push({core:s?s[1]:e,tail:s?s[2]:"",space:i>0&&0===n})})}),t})(this.text),j`<span class="sr">${this.text}</span><span class="box" aria-hidden="true">${this.units.map(e=>j`${e.space?" ":""}<span class="w">${e.core}${e.tail?j`<span class="p">${e.tail}</span>`:""}</span>`)}</span>`}};e([Se()],on.prototype,"text",void 0),e([Se({type:Number})],on.prototype,"lines",void 0),e([Se({type:Boolean,reflect:!0})],on.prototype,"reserve",void 0),e([Se({type:Boolean})],on.prototype,"drop",void 0),on=e([Ve("efa-clamp")],on);let rn=class extends ce{constructor(){super(...arguments),this.photo=null,this.ratio="4 / 3",this.label="",this.sizes="100vw",this.eager=!1,this.broken=!1}static{this.styles=[Re,o`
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
    `]}willUpdate(e){e.has("photo")&&e.get("photo")?.small!==this.photo?.small&&(this.broken=!1)}render(){const e=this.broken?null:this.photo,t="fill"===this.ratio;return j`<div class="box ${t?"fill":""}" style="${t?"":`aspect-ratio:${this.ratio};`}${e?.color?`background:${e.color}`:""}">
      ${e?j`<img
            src=${e.small}
            srcset=${e.large===e.small?Z:`${e.small} 480w, ${e.large} 1200w`}
            sizes=${this.sizes}
            alt=""
            draggable="false"
            loading=${this.eager?"eager":"lazy"}
            decoding="async"
            @error=${()=>this.broken=!0}
          />`:j`<div class="none" aria-hidden="true"><span>${this.label.trim().charAt(0).toUpperCase()}</span></div>`}
    </div>`}};e([Se({attribute:!1})],rn.prototype,"photo",void 0),e([Se()],rn.prototype,"ratio",void 0),e([Se()],rn.prototype,"label",void 0),e([Se()],rn.prototype,"sizes",void 0),e([Se({type:Boolean})],rn.prototype,"eager",void 0),e([ze()],rn.prototype,"broken",void 0),rn=e([Ve("efa-photo")],rn);let ln=class extends ce{constructor(){super(),this.date="",this.q="",this.web=null,this.webFailure=null,this.limit=40,this.seq=0,this.timer=0,new xi(this,wi)}static{this.styles=[Re,Ce,Oi,o`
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
    `]}connectedCallback(){super.connectedCallback(),wi.wantCookbook(),wi.needIdeas(),wi.needSources()}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.timer),this.seq+=1}onInput(e){this.q=e.target.value,this.limit=40,this.search(700)}search(e){this.web=null,this.webFailure=null,window.clearTimeout(this.timer);const t=++this.seq,i=this.q.trim();i.length<3||!wi.canSearch||(this.timer=window.setTimeout(async()=>{try{const e=await wi.api.search(i);if(t!==this.seq)return;wi.noteHits(e.hits??[]),this.web=e}catch(e){t===this.seq&&(this.webFailure=tt(e))}},e))}pick(e){$i.closeSheet(),Ti(e,this.date)}row(e,t,i){const{title:n}=Pt(e.title),s=[_t(t),i].filter(Boolean).join(" · ");return j`<li>
      <button class="row" @click=${()=>this.pick(e)}>
        <efa-photo class="thumb" .photo=${e.photo} ratio="1 / 1" sizes="60px" label=${e.title}></efa-photo>
        <span class="txt"><span class="t"><efa-clamp .lines=${2} .text=${n}></efa-clamp></span>${s?j`<span class="meta">${s}</span>`:Z}</span>
        ${Te("plus")}
      </button>
    </li>`}ownRow(e){return this.row({ref:Ct(e.id),title:e.name,photo:e.photo,servings:null},e.minutes,e.tags[0]??We("cookbook"))}hitRow(e){const t=e.favorite?We("cookbook"):wi.sourceName(e.source)||Rt(e.url);return this.row({ref:Mt(e.key),title:e.title,photo:ui(e),servings:null,saved:e.favorite||void 0},e.total_time,t)}idea(e){const{title:t}=Pt(e.title);return j`<button class="idea" @click=${()=>this.pick({ref:e.ref,title:e.title,photo:e.photo,servings:e.servings})}>
      <efa-photo .photo=${e.photo} ratio="4 / 3" sizes="148px" label=${e.title}></efa-photo>
      <span class="t"><efa-clamp reserve .lines=${2} .text=${t}></efa-clamp></span>
      <span class="meta">${_t(e.minutes)}</span>
    </button>`}waitingRows(){return j`${tn()}
      <div class="skel rowlike" aria-hidden="true"></div>
      <div class="skel rowlike" aria-hidden="true"></div>`}cookbook(e){if(e.length)return j`<ul class="rows">${e.slice(0,this.limit).map(e=>this.ownRow(e))}</ul>
        ${e.length>this.limit?j`<button class="btn quiet more" @click=${()=>this.limit+=40}>${We("pick_more")}</button>`:Z}`;const t=wi.cookbookState;return"ready"===t?j`<p class="hint">${We("pick_cookbook_empty")}</p>`:"error"===t?j`<div class="said" role="alert">
        <p class="hint">${We("pick_cookbook_failed")}</p>
        <button class="btn secondary small" @click=${()=>wi.wantCookbook()}>${We("retry")}</button>
      </div>`:this.waitingRows()}fromWeb(e){if(!wi.canSearch)return j`<p class="hint">${We("pick_no_sites")}</p>`;if(this.webFailure)return j`<div class="said" role="alert">
        <p class="hint">${We("pick_web_failed")}</p>
        <button class="btn secondary small" @click=${()=>this.search(0)}>${We("retry")}</button>
      </div>`;if(this.q.trim().length<3)return j``;if(!this.web)return this.waitingRows();const t=new Set(e.map(e=>e.source).filter(Boolean)),i=(this.web.hits??[]).filter(e=>!t.has(e.url)),n=qi(this.web.errors??[],e=>wi.sourceName(e)),s=n?j`<p class="meta site">${n}</p>`:Z;return j`${i.length?j`<ul class="rows">${i.map(e=>this.hitRow(e))}</ul>`:n?Z:j`<p class="hint">${We("pick_web_none")}</p>`}${s}`}ideas(){const e=wi.ideasState,t=wi.ideas.slice(0,5);return"ready"!==e||t.length?"error"===e?Z:j`<h3 class="sec">${We("pick_ideas")}</h3>
      ${"ready"===e?j`<div class="ideas">${t.map(e=>this.idea(e))}</div>`:j`${tn()}
            <div class="ideas" aria-hidden="true">${Array.from({length:3},()=>j`<div class="skel"></div>`)}</div>`}`:Z}render(){const e=this.q.trim(),t=e?wi.find(e):wi.saved,i=e.length>=3||!wi.canSearch||this.webFailure;return j`
      <label class="input">
        ${Te("search")}
        <input
          type="search"
          id="pick-search"
          placeholder=${We("search")}
          aria-label=${We("search_label")}
          enterkeyhint="search"
          autocomplete="off"
          .value=${this.q}
          @input=${this.onInput}
          @keydown=${e=>{"Enter"!==e.key||this.web||this.search(0)}}
        />
        ${this.q?j`<button
              class="icon-btn"
              aria-label=${We("search_clear")}
              @click=${()=>{this.q="",this.search(0)}}
            >
              ${Te("x")}
            </button>`:Z}
      </label>
      ${e?j`
            ${t.length?j`<h3 class="sec">${We("pick_in_cookbook")}</h3>${this.cookbook(t)}`:Z}
            ${i?j`<h3 class="sec">${We("pick_web")}</h3>${this.fromWeb(t.slice(0,this.limit))}`:t.length?Z:j`<p class="hint none">${We("pick_none")}</p>`}
          `:j`
            ${this.ideas()}
            <h3 class="sec">${We("cookbook")}</h3>
            ${this.cookbook(t)}
          `}
    `}};e([Se()],ln.prototype,"date",void 0),e([ze()],ln.prototype,"q",void 0),e([ze()],ln.prototype,"web",void 0),e([ze()],ln.prototype,"webFailure",void 0),e([ze()],ln.prototype,"limit",void 0),ln=e([Ve("efa-sheet-pick")],ln);const cn=new Set(["twice","not_on_list","already_sent"]),dn=new Set(["picnic_cart_changed","picnic_maybe_no_undo","picnic_nothing_to_undo","not_found"]),hn=e=>e.trim().replace(/\s+/g," ").toLocaleLowerCase(),pn=e=>({label:We("undo"),run:e}),un=e=>"de"===Le()?e.replace(/(\d)\.(\d)/g,"$1,$2"):e,fn=e=>(e=>{const t=e.trim();return/^\d+(?:[.,]\d+)?[ \t]*(?:\p{L}[\p{L}.]*)?$/u.test(t)?zt(t):null})(e)??un(e);let gn=null;const mn=e=>(gn&&gn.locale===Ue()||(gn={locale:Ue(),format:new Intl.NumberFormat(Ue(),{style:"currency",currency:"EUR"})}),gn.format.format(e/100));class _n{constructor(){this.sending=null,this.result=null,this.undoing=!1,this.choice=new Map,this.wasSent=new Set,this.pieces=new Map,this.timers=new Map,this.smalls=new Map,this.rowFailures=new Map,this.listeners=new Set,this.watchers=0}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}emit(){for(const e of this.listeners)e()}watch(){this.watchers+=1;let e=!0;return()=>{e&&(e=!1,this.watchers-=1,this.watchers>0||(this.flushPieces(),this.result=null,this.rowFailures.clear()))}}see(e){if(e)for(const t of e.items)null!==t.sent_at&&this.wasSent.add(t.item_id)}amountOf(e){const t=this.pieces.get(hn(e.name))??e.amount;return e.product&&t<1&&this.smallOf(e)<1?1:t}smallOf(e){return e.small?Math.max(0,this.smalls.get(hn(e.name))??e.small_amount??0):0}sendable(e){return!!e.product&&!e.skip&&null===e.sent_at&&this.amountOf(e)+this.smallOf(e)>=1}picked(e){return!!this.sendable(e)&&(this.choice.get(e.item_id)??("picnic"===e.buyer&&!e.cart_hint&&!this.wasSent.has(e.item_id)))}setPicked(e,t){this.sending||(this.choice.set(e.item_id,t),this.emit())}failureOf(e){return this.rowFailures.get(e)??null}totals(e){const t={entries:0,products:0,cents:0,unpriced:0};for(const i of e){if(!this.picked(i))continue;t.entries+=1;const e=[[i.product,this.amountOf(i)],[i.small,this.smallOf(i)]];for(const[i,n]of e)!i||n<1||(t.products+=1,null===i.price?t.unpriced+=1:t.cents+=i.price*n)}return t}setAmount(e,t){if(!e.product||this.sending)return;const i=hn(e.name),n=this.smallOf(e)>=1?0:1,s=Math.min(20,Math.max(n,Math.round(t)));e.small&&!this.smalls.has(i)&&this.smalls.set(i,this.smallOf(e)),this.pieces.set(i,s),window.clearTimeout(this.timers.get(i)),this.timers.set(i,window.setTimeout(()=>this.savePieces(e.name),700)),this.emit()}savePieces(e){const t=hn(e);window.clearTimeout(this.timers.get(t)),this.timers.delete(t);const i=this.pieces.get(t),n=wi.shop?.items.find(e=>hn(e.name)===t)?.product;void 0===i||!n||i<1||(this.pieces.delete(t),wi.shopRun(e=>{for(const n of e.items)hn(n.name)===t&&null===n.sent_at&&(n.amount=i)},()=>wi.api.picnicMap(e,n,i)).then(e=>{e.ok||$i.fail(Pi("picnic_amount_failed",e.failure))}),this.emit())}flushPieces(){for(const e of[...this.timers.keys()]){const t=wi.shop?.items.find(t=>hn(t.name)===e)?.name;t?this.savePieces(t):(window.clearTimeout(this.timers.get(e)),this.timers.delete(e))}}setSmallAmount(e,t){if(!e.small||null!==e.sent_at||this.sending)return;const i=this.amountOf(e)>=1?0:1;this.smalls.set(hn(e.name),Math.min(20,Math.max(i,Math.round(t)))),this.emit()}keptAmount(e){const t=this.amountOf(e);return!(t>=1)||e.rest||e.small&&this.smallOf(e)>=1?void 0:t}forgetLocal(e){const t=hn(e);window.clearTimeout(this.timers.get(t)),this.timers.delete(t),this.pieces.delete(t),this.smalls.delete(t)}async map(e,t,i,n=!1){const s=hn(e.name),a={product:e.product,amount:this.keptAmount(e)};this.forgetLocal(e.name),this.rowFailures.delete(e.item_id);const o=await wi.shopRun(e=>{for(const n of e.items)hn(n.name)===s&&null===n.sent_at&&(n.product={...t},n.amount=i??1,n.rest=null)},()=>wi.api.picnicMap(e.name,t,i));if(!o.ok)return void $i.fail(Pi("picnic_map_failed",o.failure));if(this.choice.delete(e.item_id),n)return;const r={...e,product:t};$i.say(We("picnic_mapped",{name:e.name}),pn(()=>a.product?this.map(r,a.product,a.amount,!0):this.unmap(r,!0)))}async unmap(e,t=!1){const i=hn(e.name),n={product:e.product,amount:this.keptAmount(e),small:e.small};if(!n.product)return;this.forgetLocal(e.name),this.rowFailures.delete(e.item_id);const s=await wi.shopRun(e=>{for(const t of e.items)hn(t.name)===i&&null===t.sent_at&&(t.product=null,t.small=null,t.small_amount=0,t.rest=null,t.amount=1)},()=>wi.api.picnicUnmap(e.name));if(!s.ok)return void $i.fail(Pi("picnic_forget_failed",s.failure));if(t)return;const a=n.product;$i.say(We("picnic_forgot",{name:e.name}),pn(async()=>{const t={...e,product:null,small:null};await this.map(t,a,n.amount,!0),n.small&&await this.mapSmall({...t,product:a},n.small,!0)}))}async mapSmall(e,t,i=!1){const n=hn(e.name),s=this.amountOf(e)<1;this.smalls.delete(n),!t&&s&&this.pieces.delete(n),this.rowFailures.delete(e.item_id);const a=await wi.shopRun(e=>{for(const i of e.items)hn(i.name)===n&&null===i.sent_at&&(i.small=t?{...t}:null,t||(i.small_amount=0,i.amount<1&&(i.amount=1)))},()=>wi.api.picnicMapSmall(e.name,t));a.ok?i||$i.say(We(t?"picnic_small_mapped":"picnic_small_removed",{name:e.name})):$i.fail(Pi(t?"picnic_small_failed":"picnic_small_remove_failed",a.failure))}async skip(e,t,i=!1){const n=hn(e.name);this.rowFailures.delete(e.item_id);const s=await wi.shopRun(e=>{for(const i of e.items)hn(i.name)===n&&(i.skip=t,i.buyer=t?"self":e.groups.find(e=>e.key===i.group)?.buyer??"self")},()=>wi.api.picnicSkip(e.name,t));s.ok?i||$i.say(We(t?"picnic_skipped":"picnic_unskipped",{name:e.name}),pn(()=>this.skip({...e,skip:t},!t,!0))):$i.fail(Pi("picnic_skip_failed",s.failure))}async send(){const e=wi.shop;if(this.sending||this.undoing||!e||!e.picnic.available)return;const t=e.items.filter(e=>this.picked(e)).map(e=>{const t=this.smallOf(e),i={item_id:e.item_id,product_id:e.product.id,amount:this.amountOf(e),...t?{small_amount:t}:{}};return{name:e.name,entry:i}});if(!t.length)return;const i=wi.holdShopPoll();this.sending={done:0,total:t.length},this.result=null,this.rowFailures.clear(),this.emit(),this.flushPieces();const n=[],s=[];let a=null,o=!1,r=0;for(let e=0;e<t.length;e+=60){const i=t.slice(e,e+60);if(a||o){if(r+=i.length,o)for(const e of i)s.push({item_id:e.entry.item_id,code:"not_tried",message:""});continue}const l=await wi.shopRun(null,()=>wi.api.picnicSend(i.map(e=>e.entry)),e=>t=>_n.mark(t,e));l.ok?(n.push(...l.value.sent??[]),s.push(...l.value.failed??[]),_n.stoppedIn(i.map(e=>e.entry),l.value.failed??[])&&(o=!0)):(a=l.failure,r+=i.length),this.sending={done:Math.min(t.length,e+i.length),total:t.length},this.emit()}const l=new Set(n.map(e=>e.item_id)),c=new Set(s.filter(e=>"maybe_sent"===e.code).map(e=>e.item_id)),d=s.filter(e=>l.has(e.item_id)&&!c.has(e.item_id)),h=s.filter(e=>!l.has(e.item_id)&&!c.has(e.item_id));for(const e of[...l,...c]){this.choice.delete(e),this.wasSent.add(e);const i=t.find(t=>t.entry.item_id===e)?.name;i&&this.forgetLocal(i)}for(const e of h)this.rowFailures.set(e.item_id,{code:`picnic_${e.code||"error"}`}),this.wasSent.delete(e.item_id);const p=n.filter(e=>!c.has(e.item_id)),u=!!a&&("offline"===a.code||"unknown"===a.code),f={kind:!p.length||s.length||a?p.length||c.size?"partial":u?"unclear":"failed":"done",total:t.length,sent:p.map(e=>e.item_id),whole:p.length-d.length,products:p.reduce((e,t)=>e+(t.amount>=1?1:0)+((t.small_amount??0)>=1?1:0),0),maybe:c.size,smallFailed:d.length,other:h.filter(e=>"not_tried"!==e.code).length,stopped:s.some(e=>"not_tried"===e.code)||!!a&&r>0&&p.length+c.size>0,why:a?it(a,"picnic_send_failed"):""};if("failed"===f.kind&&!a){const e=h.find(e=>"not_tried"!==e.code)??h[0];f.why=e?it({code:`picnic_${e.code||"error"}`},"picnic_send_failed"):We("picnic_send_failed")}this.sending=null,i(),(u||!a&&n.length+s.length<t.length)&&wi.loadShop(!1),this.watchers>0?this.result=f:this.tellAway(f),this.emit()}static stoppedIn(e,t){if(t.some(e=>"not_tried"===e.code))return!0;const i=t[t.length-1];if(!i||i.item_id!==e[e.length-1]?.item_id)return!1;if(i.code&&cn.has(i.code))return!1;const n=e.find(e=>e.item_id===i.item_id);return!("error"===i.code&&n&&n.amount<1)}static mark(e,t){const i=(new Date).toISOString(),n=new Set((t.failed??[]).filter(e=>"maybe_sent"===e.code).map(e=>e.item_id)),s=new Map((t.sent??[]).map(e=>[e.item_id,e]));for(const t of e.items){const e=s.get(t.item_id);(e||n.has(t.item_id))&&(t.sent_at=i,t.sent_uncertain=n.has(t.item_id),t.cart_hint=null,e&&(t.amount=e.amount,t.small_amount=e.small_amount??0))}}tellAway(e){"done"===e.kind?$i.say(`${Be("picnic_done",e.products)}.`):"unclear"===e.kind?$i.fail(`${We("picnic_unclear_title")} ${We("picnic_unclear_hint")}`):"partial"===e.kind?$i.fail(We(e.other||e.smallFailed||e.why?"picnic_partial_lead":"picnic_partial_lead_maybe")):$i.fail(`${We("picnic_failed_title")} ${e.why}`)}async undoAll(){const e=this.result;if(!e||this.undoing||this.sending||!e.sent.length)return;this.undoing=!0,this.emit();let t=0,i=0,n=!1;const s=[],a=[];for(const o of e.sent){const e=wi.shop?.items.find(e=>e.item_id===o);if(!e||!ai(e))continue;if(n){i+=1,a.push(o);continue}const r=wi.picnicUndo(e,!0);if(!r)continue;const l=await r;if(l.ok){t+=1,this.choice.set(o,!1);continue}const c=l.failure;s.push({name:e.name,text:it(c,"shop_cart_undo_failed")}),dn.has(c.code)||(n=!0,a.push(o))}this.undoing=!1,s.length||i?this.result===e&&(this.result={...e,sent:a,undo:{back:t,total:t+s.length+i,kept:s,untried:i}}):(this.result=null,$i.say(We("picnic_undo_all_done"))),this.emit()}}const bn=new _n,vn=(e,t)=>[e.unit_quantity??"",t>1&&null!==e.price?We("picnic_each",{price:mn(e.price)}):""].filter(Boolean).join(" · "),kn=e=>wi.shop?.items.find(t=>t.item_id===e),yn=e=>[e.unit_quantity??"",null===e.price?"":mn(e.price)].filter(Boolean).join(" · ");let wn=class extends ce{constructor(){super(),this.item=0,this.small=!1,this.typed=null,this.phase="idle",this.hits=[],this.failure=null,this.seq=0,new xi(this,wi)}static{this.styles=[Re,Ce,Oi,o`
      .sec:first-child {
        margin-top: 2px;
      }
      
      .kept {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 60px;
        padding: 8px 0;
        border-top: 1px solid var(--ef-rule);
        border-bottom: 1px solid var(--ef-rule);
      }
      .kept .btn {
        flex: none;
        margin-right: -12px;
      }
      .pn {
        font-size: 17px;
        line-height: 1.3;
        font-weight: 600;
        overflow-wrap: anywhere;
      }
      .meta {
        font-variant-numeric: tabular-nums;
      }
      form {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
        margin-top: 22px;
      }
      form:first-child {
        margin-top: 4px;
      }
      label.cap {
        font-size: 17px;
        font-weight: 600;
      }
      .find {
        display: flex;
        gap: 10px;
        align-items: stretch;
      }
      .find .input {
        flex: 1;
        min-width: 0;
      }
      .find .btn {
        flex: none;
      }
      .btn[aria-disabled="true"] {
        opacity: 0.4;
        cursor: default;
      }
      .input.off {
        opacity: 0.4;
      }
      .note {
        font-size: 15px;
        line-height: 1.4;
        color: var(--ef-ink-2);
      }
      .error {
        margin-top: 0;
      }
      
      .hits {
        margin-top: 14px;
      }
      .hit {
        width: 100%;
        min-height: 64px;
        padding: 9px 0;
        display: flex;
        align-items: center;
        gap: 14px;
        transition: background-color 0.15s;
      }
      @media (hover: hover) {
        .hit:hover {
          background: var(--ef-card-2);
        }
      }
      .dot {
        width: 24px;
        height: 24px;
        flex: none;
        border: 2px solid var(--ef-ink);
        border-radius: 50%;
        display: grid;
        place-items: center;
      }
      [aria-checked="true"] .dot::after {
        content: "";
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: var(--ef-ink);
      }
      [aria-checked="true"] .pn {
        font-weight: 700;
      }
      .hit .price {
        flex: none;
        font-size: 16px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .mark {
        color: var(--ef-ink);
        font-weight: 650;
      }
      .wait {
        margin-top: 14px;
      }
      .skel {
        height: 22px;
        margin: 20px 0;
        background: var(--ef-card-2);
      }
      .skel:nth-child(2n) {
        width: 72%;
      }
      .acts {
        margin-top: 22px;
        border-bottom: 1px solid var(--ef-rule);
      }
      .rest {
        margin: 0 0 12px;
      }
    `]}willUpdate(e){(e.has("small")||e.has("item"))&&(this.seq+=1,this.typed=null,this.phase="idle",this.hits=[],this.failure=null)}updated(e){const t=kn(this.item);if(!t||ai(t)||t.sent_uncertain||this.small&&!t.product)$i.closeSheet();else if(e.has("small")&&void 0!==e.get("small")){const e=this.renderRoot.querySelector("#picnic-query");(e&&!e.disabled?e:this.renderRoot.querySelector("button:not([disabled])"))?.focus()}}queryOf(e){return this.typed??e.name.slice(0,60)}async search(e){e.preventDefault();const t=kn(this.item);if(!t||!wi.shop?.picnic.search||"loading"===this.phase)return;const i=this.queryOf(t).replace(/\s+/g," ").trim().slice(0,60);if(!i)return;const n=++this.seq;this.phase="loading",this.failure=null;const s=this.small?(t.rest??"").trim().slice(0,30):"",a=this.small?(t.product?.unit_quantity??"").trim().slice(0,30):"";try{const e=await wi.api.picnicSearch(i,s||null,a||null);if(n!==this.seq)return;this.hits=this.small?[...e.filter(e=>e.fits_rest),...e.filter(e=>!e.fits_rest)]:e,this.phase="done"}catch(e){if(n!==this.seq)return;this.failure=tt(e),this.phase="error"}}choose(e,t){const i={id:t.id,name:t.name,unit_quantity:t.unit_quantity??null,price:t.price??null};$i.closeSheet(),this.small?bn.mapSmall(e,i):bn.map(e,i)}onHitKey(e){const t=[...this.renderRoot.querySelectorAll('.hits [role="radio"]')],i=t.indexOf(e.target);if(i<0)return;let n=i;if("ArrowDown"===e.key||"ArrowRight"===e.key)n=(i+1)%t.length;else{if("ArrowUp"!==e.key&&"ArrowLeft"!==e.key)return;n=(i-1+t.length)%t.length}e.preventDefault(),t[n].focus()}kept(e,t,i,n){return j`<div class="kept">
      <span class="txt"><span class="pn">${e.name}</span>${yn(e)?j`<span class="meta">${yn(e)}</span>`:Z}</span>
      <button class="btn quiet small" aria-label=${t} @click=${n}>${i}</button>
    </div>`}render(){const e=kn(this.item),t=wi.shop;if(!e||!t)return j``;const i=t.picnic.available&&t.picnic.search,n=this.queryOf(e),s=this.small?e.small:e.product,a=e=>()=>{$i.closeSheet(),e()},o=i?"error"===this.phase?j`<p class="error" id="picnic-query-hint" role="alert">${Te("x","s")}<span>${it(this.failure,"picnic_search_failed")}</span></p>`:"done"!==this.phase||this.hits.length?"idle"===this.phase?j`<p class="note" id="picnic-query-hint">${this.small&&e.rest?We("picnic_small_hint",{rest:un(e.rest)}):We("picnic_search_hint")}</p>`:Z:j`<p class="note" id="picnic-query-hint" role="status">${We("picnic_search_none")}</p>`:j`<p class="note" id="picnic-query-hint">${We(t.picnic.available?"picnic_no_search":"picnic_off_hint")}</p>`;return j`
      ${s?j`<h3 class="sec">${We("picnic_remembered")}</h3>
            ${this.small?this.kept(s,We("picnic_small_remove_for",{name:e.name}),We("picnic_small_remove"),a(()=>{bn.mapSmall(e,null)})):this.kept(s,We("picnic_forget_for",{name:e.name}),We("picnic_forget"),a(()=>{bn.unmap(e)}))}`:Z}
      <form @submit=${e=>this.search(e)}>
        <label class="cap" for="picnic-query">${We("picnic_search_label")}</label>
        <div class="find">
          <span class="input ${i?"":"off"}">
            ${Te("search")}
            <input
              id="picnic-query"
              type="text"
              inputmode="search"
              enterkeyhint="search"
              autocomplete="off"
              maxlength=${60}
              .value=${n}
              ?disabled=${!i}
              aria-describedby="picnic-query-hint"
              @input=${e=>{this.typed=e.target.value}}
            />
          </span>
          <!-- While a search runs the button stays in place for the keyboard (aria-disabled): a disabled button would drop the focus out of the sheet. -->
          <button class="btn primary" type="submit" ?disabled=${!i||!n.trim()} aria-disabled=${"loading"===this.phase?"true":"false"}>${"loading"===this.phase?We("picnic_searching"):We("picnic_search")}</button>
        </div>
        ${o}
      </form>
      ${"loading"===this.phase?j`<div class="wait" aria-busy="true">
            ${tn()}
            <div aria-hidden="true">${Array.from({length:3},()=>j`<div class="skel"></div>`)}</div>
          </div>`:Z}
      ${"done"===this.phase&&this.hits.length?j`<ul class="rows hits" role="radiogroup" aria-label=${We("picnic_hits_label")} @keydown=${this.onHitKey}>
            ${this.hits.map((t,i)=>{const n=s?.id===t.id,a=t.unit_quantity??"",o=t.fits_rest?We("picnic_fits_rest"):"",r=n||0===i&&!this.hits.some(e=>e.id===s?.id);return j`<li>
                <button class="hit" role="radio" aria-checked=${n?"true":"false"} tabindex=${r?"0":"-1"} @click=${()=>this.choose(e,t)}>
                  <span class="dot" aria-hidden="true"></span>
                  <span class="txt">
                    <span class="pn">${t.name}</span>
                    ${a||o?j`<span class="meta">${a}${a&&o?" · ":""}${o?j`<span class="mark">${o}</span>`:Z}</span>`:Z}
                  </span>
                  <span class="price">${null===t.price||void 0===t.price?We("picnic_no_price"):mn(t.price)}</span>
                </button>
              </li>`})}
          </ul>`:Z}
      ${this.small?Z:j`<div class="acts">
            ${e.product&&(e.small||e.rest)?j`<button class="act" @click=${()=>$i.openSheet({kind:"picnic-product",id:e.item_id,small:!0})}>
                  ${Te("basket")}
                  <span class="grow">${e.small?We("picnic_small_tag"):We("picnic_small_search")}</span>
                  <span class="meta">${e.small?e.small.name:e.rest?We("picnic_small_rest",{rest:un(e.rest)}):""}</span>
                </button>`:Z}
            <button class="act" @click=${a(()=>{bn.skip(e,!0)})}>${Te("hide")} ${We("picnic_never")}</button>
          </div>`}
    `}};e([Se({type:Number})],wn.prototype,"item",void 0),e([Se({type:Boolean})],wn.prototype,"small",void 0),e([ze()],wn.prototype,"typed",void 0),e([ze()],wn.prototype,"phase",void 0),e([ze()],wn.prototype,"hits",void 0),e([ze()],wn.prototype,"failure",void 0),wn=e([Ve("efa-sheet-picnic-product")],wn);let xn=class extends ce{constructor(){super(),this.gone=!1,new xi(this,wi,bn)}static{this.styles=[Re,Ce,Oi,o`
      dl {
        margin: 2px 0 16px;
      }
      dl div {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        min-height: 46px;
        padding: 11px 0;
        border-top: 1px solid var(--ef-rule);
        font-size: 17px;
      }
      dl div:last-child {
        border-bottom: 1px solid var(--ef-rule);
      }
      dt {
        font-weight: 600;
      }
      dd {
        margin: 0;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        text-align: right;
      }
    `]}updated(){const e=wi.shop;e&&!bn.sending&&bn.totals(e.items).entries||$i.closeSheet()}send(){this.gone||(this.gone=!0,$i.closeSheet(),bn.send())}render(){const e=wi.shop;if(!e)return j``;const t=bn.totals(e.items);return j`
      <dl>
        <div><dt>${We("picnic_confirm_products")}</dt><dd>${t.products}</dd></div>
        <div><dt>${We("picnic_confirm_sum")}</dt><dd>${(e=>{const t=We("picnic_about",{sum:mn(e.cents)});return e.unpriced?`${t} (${Be("picnic_unpriced",e.unpriced)})`:t})(t)}</dd></div>
      </dl>
      <p class="hint">${We("picnic_never_order")}</p>
      <div class="stack">
        <button class="btn primary block" @click=${()=>this.send()}>${We("picnic_confirm_go")}</button>
        <button class="btn quiet block" @click=${()=>$i.closeSheet()}>${We("cancel")}</button>
      </div>
    `}};xn=e([Ve("efa-sheet-picnic-send")],xn);let $n=class extends ce{constructor(){super(),this.from=null,this.servings=0,this.other="",this.wrong="",new xi(this,wi)}static{this.styles=[Re,Ce,Oi,o`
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
    `]}updated(){this.wrong&&this.renderRoot.querySelector(".error")?.scrollIntoView({block:"nearest"})}choose(e){const t=this.from;if(t){const i=wi.entry(t);return $i.closeSheet(),void(i&&Ri(i,t.date,e))}$i.closeSheet(),Ti(this.dish,e,this.servings||null)}submit(e){e.preventDefault();const t=this.other;(e=>{const t=/^(\d{4})-(\d{2})-(\d{2})$/.exec(e);return!!t&&Number(t[1])>=2e3&&Number(t[1])<=2100&&st(at(e))===e})(t)?t===this.from?.date||this.from&&wi.entry({id:this.from.id,date:t})?this.wrong="same":this.choose(t):this.wrong="invalid"}day(e,t){const i=wi.day(e),n=wi.today,s=null!==t&&i.entries.some(e=>e.id===t),a=this.from?.date===e,o=!i.entries.length&&!i.note,r=a?We("here_now"):s?We("planned_lc"):i.entries.length?j`<efa-clamp .lines=${1} .text=${Et(i.entries[0].name)}></efa-clamp>`:i.note?j`<efa-clamp .lines=${1} .text=${i.note}></efa-clamp>`:We("free_lc");return j`<button class="day ${o?"free":""} ${e===n?"now":""}" ?disabled=${s||a} @click=${()=>this.choose(e)}>
      <span class="dn">${e===n?We("today"):pt(e)} <span>${ut(e)}</span></span>
      <span class="what">${r}</span>
    </button>`}render(){const e=wi.resolve(this.dish.ref),t="own"===e.kind?e.id:null,i=wi.today,n=wi.thisMonday,s=lt(n).filter(e=>e>=i),a=lt(ot(n,7)),o=this.dish.servings??(null!==t?vt(wi.cook(t)?.yields,wi.defaultServings):null);return j`
      ${this.from||null===o?Z:j`<div class="line">
            <span>${We("servings_label")}</span>
            <efa-stepper .value=${this.servings||o} .min=${1} .max=${99} @change=${e=>this.servings=e.detail}></efa-stepper>
          </div>`}
      <h3 class="sec">${We("week_this")}</h3>
      <div class="days">${s.map(e=>this.day(e,t))}</div>
      <h3 class="sec">${We("next_week")}</h3>
      <div class="days">${a.map(e=>this.day(e,t))}</div>
      ${this.from?j`<h3 class="sec">${We("other_date")}</h3>
            <form class="date" novalidate @submit=${this.submit}>
              <label class="input ${this.wrong?"bad":""}">
                ${Te("calendar")}
                <input
                  id="move-date"
                  type="date"
                  min="2000-01-01"
                  max="2100-12-31"
                  aria-label=${We("date_label")}
                  aria-invalid=${this.wrong?"true":"false"}
                  aria-describedby=${this.wrong?"move-date-error":Z}
                  .value=${this.other}
                  @input=${e=>{this.other=e.target.value,this.wrong=""}}
                />
              </label>
              <button class="btn secondary" type="submit">${We("move_go")}</button>
            </form>
            ${this.wrong?j`<p class="error" id="move-date-error" role="alert">${Te("x","s")}<span>${We("same"===this.wrong?"date_same":"date_invalid")}</span></p>`:Z}`:Z}
    `}};e([Se({attribute:!1})],$n.prototype,"dish",void 0),e([Se({attribute:!1})],$n.prototype,"from",void 0),e([ze()],$n.prototype,"servings",void 0),e([ze()],$n.prototype,"other",void 0),e([ze()],$n.prototype,"wrong",void 0),$n=e([Ve("efa-sheet-plan")],$n);let Sn=class extends ce{constructor(){super(),this.recipe=0,this.heading="",new xi(this,wi)}static{this.styles=[Re,Ce,Oi]}render(){const e=this.recipe,t=wi.isSaved(Ct(e));return j`
      <button
        class="act"
        @click=${()=>{$i.closeSheet(),Bt.go({name:"aendern",id:e})}}
      >
        ${Te("note")} ${We("menu_edit")}
      </button>
      <button class="act" @click=${()=>$i.openSheet({kind:"tags",id:e,title:this.heading})}>${Te("tag")} ${We("menu_tags")}</button>
      <button
        class="act"
        @click=${()=>{$i.closeSheet(),function(e,t){const i=wi.setSaved(Ct(e),!t);$i.say(We(t?"hidden_done":"saved"),Si(async()=>{if(!(await i).ok)return;const n=await wi.setSaved(Ct(e),t);n.ok||$i.fail(Pi(t?"save_failed":"hide_failed",n.failure))})),i.then(e=>{e.ok||$i.fail(Pi(t?"hide_failed":"save_failed",e.failure))})}(e,t)}}
      >
        ${Te(t?"hide":"heart")} ${We(t?"menu_hide":"menu_unhide")}
      </button>
    `}};e([Se({type:Number})],Sn.prototype,"recipe",void 0),e([Se()],Sn.prototype,"heading",void 0),Sn=e([Ve("efa-sheet-recipe")],Sn);const zn=e=>({label:We("undo"),run:e}),An=e=>{const t=new Set,i=[];for(const n of e.from)t.has(n.kitchenowl_id)||(t.add(n.kitchenowl_id),i.push({id:n.kitchenowl_id,name:Pt(wi.cook(n.kitchenowl_id)?.name??n.name??"").title}));return i},Pn=e=>{const t=e.slice(0,2).join(", ");return e.length>2?`${t} +${e.length-2}`:t},En=e=>"kitchenowl_error"===e?.code?{failure:null,place:"shop_store_down"}:{failure:e,place:"shop_failed"},Tn=e=>{const t=e.where?.current??"";return t?We("shop_entry_changed",{current:t}):We("shop_entry_changed_none")};async function Rn(e,t){const i=await wi.shopUndo(e,t);i.ok||$i.fail("entry_changed"===i.failure.code?Tn(i.failure):Pi("shop_undo_failed",i.failure))}async function Cn(e,t,i){const n=await wi.shopAdd(e,t);if(n.ok){const e=n.value;$i.say((e=>{const t=e.parsed.name||e.item.name,i=e.parsed.description,n=e.item.description;switch(e.status){case"merged":return We("shop_merged",{name:e.item.name,amount:i,total:n});case"set":return We("shop_set",{name:e.item.name,total:n});case"exists":return We("shop_exists",{name:e.item.name});default:return i?We("shop_added_amount",{name:t,amount:i}):We("shop_added",{name:t})}})(e),e.undo_token?zn(()=>Rn(e.undo_token,e.item.item_id)):void 0)}else"invalid_text"!==n.failure.code&&$i.fail(Pi("shop_add_failed",n.failure),(s=i,{label:We("retry"),run:s}));var s;return n}function Mn(e){const t=wi.shopCheck(e);t&&t.then(t=>{t.ok?$i.say(We("shop_checked",{name:e.name}),zn(()=>Dn(e))):$i.fail(qn("shop_check_failed",t.failure,e.name))})}const Dn=e=>{const t=wi.shop?.done.find(t=>t.item_id===e.item_id);Fn(t??{item_id:e.item_id,name:e.name,description:e.description,department:e.department,at:""},!0)};function Fn(e,t=!1){const i=wi.shopUncheck(e);i&&i.then(i=>{i.ok?t||$i.say(We("shop_unchecked",{name:e.name})):$i.fail(qn("shop_uncheck_failed",i.failure,e.name))})}const qn=(e,t,i)=>{const n=Pi(e,t);return n===We(e)?We(e,{name:i}):n};function Nn(e,t,i=!1){const n=e.department;if(t===n)return;const s=oi(wi.shop?.departments.find(e=>e.key===t)?.name??t);wi.setDepartment(e,t).then(a=>{a.ok?i||$i.say(We("shop_department_now",{name:e.name,dept:s}),zn(()=>Nn({...e,department:t},n,!0))):$i.fail(Pi("shop_department_failed",a.failure))})}function Ln(e){if(bn.sending)return;const t=wi.picnicUndo(e,!1);t&&t.then(t=>{t.ok?$i.say(We("shop_not_in_cart_done",{name:e.name})):$i.fail(Pi("shop_cart_undo_failed",t.failure))})}const Un=e=>wi.shop?.items.find(t=>t.item_id===e);let In=class extends ce{constructor(){super(),this.item=0,this.typed=null,this.seen=null,this.saving=!1,this.said="",new xi(this,wi,bn)}static{this.styles=[Re,Ce,Oi,o`
      form {
        display: grid;
        gap: 10px;
        margin-top: 4px;
      }
      label.cap {
        font-size: 17px;
        font-weight: 600;
      }
      .amount {
        display: flex;
        gap: 10px;
        align-items: stretch;
      }
      .amount .input {
        flex: 1;
        min-width: 0;
      }
      .amount .btn {
        flex: none;
      }
      .note {
        font-size: 15px;
        line-height: 1.4;
        color: var(--ef-ink-2);
      }
      .error {
        margin-top: 0;
      }
      .acts {
        margin-top: 18px;
      }
      .maybe {
        margin-top: 18px;
        font-size: 15px;
        line-height: 1.45;
        color: var(--ef-ink-2);
      }
    `]}updated(){const e=Un(this.item);e&&!ai(e)||$i.closeSheet()}async save(e){e.preventDefault();const t=Un(this.item);if(!t||this.saving)return;const i=(this.typed??t.description).replace(/\s+/g," ").trim();if([...i].length>60)return void(this.said=We("shop_invalid_amount"));if(i===t.description)return void $i.closeSheet();this.saving=!0,this.said="";const n=await async function(e,t,i){const n=wi.shopUpdate(e,t,i);if(!n)return null;const s=await n;if(s.ok){const e=s.value;if(e.undo_token){const t=e.undo_token,i=e.item.description?We("shop_set",{name:e.item.name,total:e.item.description}):We("shop_set_none",{name:e.item.name});$i.say(i,zn(()=>Rn(t,e.item.item_id)))}else $i.say(We("shop_amount_same"));return null}return"entry_changed"===s.failure.code?Tn(s.failure):"invalid_text"===s.failure.code?We("shop_invalid_amount"):Pi("shop_update_failed",s.failure)}(t,i,this.seen??void 0);this.saving=!1,null===n?$i.closeSheet():(this.said=n,this.seen=null,this.updateComplete.then(()=>this.renderRoot.querySelector("#shop-amount")?.focus()))}render(){const e=Un(this.item);if(!e)return j``;const t=this.typed??e.description,i=wi.shop?.departments.find(t=>t.key===e.department);return j`
      <form @submit=${e=>this.save(e)}>
        <label class="cap" for="shop-amount">${We("shop_amount_label")}</label>
        <div class="amount">
          <span class="input ${this.said?"bad":""}">
            <input
              id="shop-amount"
              type="text"
              inputmode="text"
              enterkeyhint="done"
              autocomplete="off"
              .value=${t}
              aria-invalid=${this.said?"true":"false"}
              aria-describedby=${this.said?"shop-amount-error":"shop-amount-hint"}
              @input=${t=>{null===this.typed&&(this.seen=e.description),this.typed=t.target.value,this.said=""}}
            />
          </span>
          <button class="btn primary" type="submit" ?disabled=${this.saving}>${this.saving?We("saving"):We("save")}</button>
        </div>
        ${this.said?j`<p class="error" id="shop-amount-error" role="alert">${Te("x","s")}<span>${this.said}</span></p>`:j`<p class="note" id="shop-amount-hint">${We("shop_amount_hint")}</p>`}
      </form>
      <div class="acts">
        <button class="act" @click=${()=>$i.openSheet({kind:"shop-aisle",id:e.item_id})}>
          ${Te("aisle")} <span class="grow">${We("shop_department")}</span> <span class="meta">${i?oi(i.name):""}</span>
        </button>
        ${e.sent_uncertain?j`<button
              class="act"
              ?disabled=${!!bn.sending}
              @click=${()=>{$i.closeSheet(),Ln(e)}}
            >
              ${Te("basket")} ${We("shop_not_in_cart")}
            </button>`:Z}
        <button
          class="act danger"
          @click=${()=>{$i.closeSheet(),function(e){const t=wi.shopRemove(e);t&&t.then(t=>{t.ok?$i.say(We("shop_removed",{name:e.name}),zn(()=>Rn(t.value.token,e.item_id))):$i.fail("entry_changed"===t.failure.code?Tn(t.failure):qn("shop_remove_failed",t.failure,e.name))})}(e)}}
        >
          ${Te("trash")} ${We("shop_remove")}
        </button>
      </div>
      ${e.sent_uncertain?j`<p class="maybe">${We("shop_maybe")}</p>`:Z}
    `}};e([Se({type:Number})],In.prototype,"item",void 0),e([ze()],In.prototype,"typed",void 0),e([ze()],In.prototype,"saving",void 0),e([ze()],In.prototype,"said",void 0),In=e([Ve("efa-sheet-shop-item")],In);let On=class extends ce{constructor(){super(),this.item=0,new xi(this,wi)}static{this.styles=[Re,Ce,Oi,o`
      [role="radio"] {
        width: 100%;
        min-height: 52px;
        display: flex;
        align-items: center;
        gap: 14px;
        font-size: 17px;
        border-top: 1px solid var(--ef-rule);
        transition: background-color 0.15s;
      }
      li:first-child [role="radio"] {
        border-top: 0;
      }
      @media (hover: hover) {
        [role="radio"]:hover {
          background: var(--ef-card-2);
        }
      }
      .dot {
        width: 24px;
        height: 24px;
        flex: none;
        border: 2px solid var(--ef-ink);
        border-radius: 50%;
        display: grid;
        place-items: center;
      }
      [aria-checked="true"] .dot::after {
        content: "";
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: var(--ef-ink);
      }
      [aria-checked="true"] {
        font-weight: 650;
      }
    `]}updated(){Un(this.item)||$i.closeSheet()}pick(e){const t=Un(this.item);$i.closeSheet(),t&&Nn(t,e)}onKey(e){const t=[...this.renderRoot.querySelectorAll('[role="radio"]')],i=t.indexOf(e.target);if(i<0)return;let n=i;if("ArrowDown"===e.key||"ArrowRight"===e.key)n=(i+1)%t.length;else{if("ArrowUp"!==e.key&&"ArrowLeft"!==e.key)return;n=(i-1+t.length)%t.length}e.preventDefault(),t[n].focus()}render(){const e=Un(this.item),t=wi.shop;if(!e||!t)return j``;const i=t.departments.some(t=>t.key===e.department)?e.department:t.departments[t.departments.length-1]?.key;return j`<ul role="radiogroup" aria-label=${We("shop_department_title")} @keydown=${this.onKey}>
      ${t.departments.map(e=>{const t=e.key===i;return j`<li>
          <button role="radio" aria-checked=${t?"true":"false"} tabindex=${t?"0":"-1"} @click=${()=>this.pick(e.key)}>
            <span class="dot" aria-hidden="true"></span>${oi(e.name)}
          </button>
        </li>`})}
    </ul>`}};e([Se({type:Number})],On.prototype,"item",void 0),On=e([Ve("efa-sheet-shop-aisle")],On);const Wn=(e,t)=>e.toLocaleLowerCase()===t.toLocaleLowerCase();let Bn=class extends ce{constructor(){super(),this.recipe=0,this.chosen=null,this.added=[],this.error="",new xi(this,wi)}static{this.styles=[Re,Ce,Oi,o`
      .rows li {
        border-top: 1px solid var(--ef-rule);
      }
      .tick {
        width: 100%;
        min-height: 56px;
        display: flex;
        align-items: center;
        gap: 14px;
        font-size: 17px;
        line-height: 1.25;
      }
      .tick .name {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      @media (hover: hover) {
        .tick:hover {
          background: var(--ef-card-2);
        }
      }
      .own {
        display: flex;
        gap: 10px;
        align-items: center;
      }
      .own .input {
        flex: 1;
        min-width: 0;
      }
      .add {
        width: 52px;
        height: 52px;
        border: 2px solid var(--ef-ink);
      }
      .said {
        display: grid;
        gap: 10px;
        justify-items: start;
      }
    `]}connectedCallback(){super.connectedCallback(),wi.needTags()}get had(){return wi.cook(this.recipe)?.tags??wi.recipe(Ct(this.recipe)).recipe?.tags??[]}toggle(e){const t=this.chosen??this.had,i=t.some(t=>Wn(t,e));!i&&t.length>=30?this.error=We("tags_too_many",{max:30}):(this.error="",this.chosen=i?t.filter(t=>!Wn(t,e)):[...t,e])}addOwn(){const e=(e=>e.replace(/\s+/g," ").trim())(this.input.value);if(!e)return void this.input.focus();if([...e].length>64)return this.error=We("tags_too_long",{max:64}),void this.input.focus();const t=[...wi.allTags,...this.added].find(t=>Wn(t,e)),i=t??e;t||(this.added=[...this.added,i]);(this.chosen??this.had).some(e=>Wn(e,i))||this.toggle(i),this.error||(this.input.value=""),this.input.focus()}save(e){e.preventDefault();const t=this.had,i=this.chosen??t;$i.closeSheet();const n=i.length===t.length&&i.every(e=>t.some(t=>Wn(e,t)));n||Di(this.recipe,i,t)}render(){const e=this.chosen??this.had,t=wi.order([...new Set([...wi.allTags,...this.had,...this.added])]),i=wi.tagsSettled||t.length?t.length?j`<ul class="rows">
            ${t.map(t=>{const i=e.some(e=>Wn(e,t));return j`<li>
                <button type="button" class="tick ${i?"on":""}" role="checkbox" aria-checked=${i?"true":"false"} @click=${()=>this.toggle(t)}>
                  <span class="box">${i?Te("check","s"):Z}</span><span class="name">${t}</span>
                </button>
              </li>`})}
          </ul>`:j`<p class="hint">${We("tags_none")}</p>`:j`${tn()}<div class="skel" style="height: 168px" aria-hidden="true"></div>`;return j`<form @submit=${this.save}>
      ${i}
      <h3 class="sec">${We("tags_own")}</h3>
      <div class="own">
        <label class="input ${this.error?"bad":""}">
          <input
            id="tag-new"
            type="text"
            placeholder=${We("tags_own_placeholder")}
            aria-label=${We("tags_own")}
            aria-describedby=${this.error?"tags-error":Z}
            autocomplete="off"
            enterkeyhint="done"
            @keydown=${e=>{"Enter"===e.key&&(e.preventDefault(),this.addOwn())}}
            @input=${()=>this.error=""}
          />
        </label>
        <button type="button" class="icon-btn add" aria-label=${We("tags_add")} @click=${()=>this.addOwn()}>${Te("plus")}</button>
      </div>
      ${this.error?j`<p class="error" id="tags-error" role="alert">${Te("x","s")}<span>${this.error}</span></p>`:Z}
      <div class="stack">
        <button class="btn primary block" type="submit">${We("save")}</button>
      </div>
    </form>`}};e([Se({type:Number})],Bn.prototype,"recipe",void 0),e([ze()],Bn.prototype,"chosen",void 0),e([ze()],Bn.prototype,"added",void 0),e([ze()],Bn.prototype,"error",void 0),e([Ae("#tag-new")],Bn.prototype,"input",void 0),Bn=e([Ve("efa-sheet-tags")],Bn);let jn=class extends ce{constructor(){super(),this.step=-1,this.lock=null,this.startX=0,this.synced=!1,this.onVisible=()=>{"visible"===document.visibilityState&&this.awake()},this.onKey=e=>{$i.sheet||("ArrowRight"===e.key&&this.move(1),"ArrowLeft"===e.key&&this.move(-1))},new xi(this,wi,$i)}static{this.styles=[Re,Ce,Me,o`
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
    `]}connectedCallback(){super.connectedCallback(),this.awake(),document.addEventListener("visibilitychange",this.onVisible),window.addEventListener("keydown",this.onKey);const e=Bt.previous,t=null!==e&&(e===Nt({name:"rezept",ref:this.ref})||e===Nt({name:"rezept",ref:wi.resolve(this.ref)}));this.synced=t||"ready"===wi.planState,wi.wantRecipe(this.ref,t?null:wi.plannedServings(this.ref),t)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this.onVisible),window.removeEventListener("keydown",this.onKey),this.lock?.release().catch(()=>{}),this.lock=null}updated(){if(this.synced||"ready"!==wi.planState)return;this.synced=!0;const e=wi.plannedServings(this.ref);null!==e&&wi.wantRecipe(this.ref,e)}async awake(){try{const e=navigator.wakeLock,t=await(e?.request("screen"))??null;if(!this.isConnected)return void t?.release().catch(()=>{});this.lock=t}catch{this.lock=null}}get first(){return"phone"===$i.layout?0:1}get current(){return Math.max(this.first,this.step)}move(e){const t=wi.recipe(this.ref).recipe?.steps.length??0;this.step=Math.min(t,Math.max(this.first,this.current+e))}leave(e){Bt.back({name:"start"}),e&&$i.say(We("cook_enjoy"))}frame(e){return j`<div class="cook ${$i.layout}">
      <header class="field">
        <div class="top-row"><button class="icon-btn" aria-label=${We("cook_end")} @click=${()=>this.leave(!1)}>${Te("x")}</button></div>
        <div class="ticks"></div>
      </header>
      <main><section class="stage">${e}</section></main>
    </div>`}render(){const e=wi.recipe(this.ref),t=e.recipe;if(!t){if("error"===e.state){const t="not_found"===e.failure?.code;return this.frame(j`<div class="said" role="alert">
            <h2 class="t1">${t?We("recipe_gone"):it(e.failure,"recipe_failed")}</h2>
            ${t?Z:j`<button class="btn secondary" @click=${()=>wi.wantRecipe(this.ref,wi.plannedServings(this.ref))}>${We("retry")}</button>`}
          </div>`)}return this.frame(j`${tn()}
        <div aria-hidden="true">
          <div class="skel plate"></div>
          <div class="skel plate line"></div>
          <div class="skel plate line"></div>
        </div>`)}const i="phone"===$i.layout,n=t.steps.length,s=Math.min(n,this.current),a=e.servings,o=Dt(wi.resolve(this.ref)),{title:r}=Pt(t.title),l=j`<efa-ingredients large .lines=${t.ingredients} of=${o} ?busy=${e.busy}></efa-ingredients>`;return j`<div
      class="cook ${$i.layout}"
      @pointerdown=${e=>this.startX=e.clientX}
      @pointerup=${e=>{const t=e.clientX-this.startX;"touch"===e.pointerType&&Math.abs(t)>70&&this.move(t<0?1:-1)}}
    >
      <header class="field">
        <div class="top-row">
          <button class="icon-btn" aria-label=${We("cook_end")} @click=${()=>this.leave(!1)}>${Te("x")}</button>
          <h1 class="name"><efa-clamp .lines=${1} .text=${r}></efa-clamp></h1>
          ${i&&s>0?j`<button class="ing-btn" @click=${()=>$i.openSheet({kind:"ingredients",ref:this.ref})}>${We("ingredients")}</button>`:Z}
        </div>
        <div
          class="ticks"
          role="progressbar"
          aria-label=${We("cook_progress")}
          aria-valuemin="0"
          aria-valuemax=${n}
          aria-valuenow=${s}
          aria-valuetext=${0===s?We("ingredients"):We("cook_step",{n:s,total:n})}
        >
          ${t.steps.map((e,t)=>j`<span class="tick ${t+1<s?"done":t+1===s?"on":"todo"}"></span>`)}
        </div>
      </header>
      <main>
        ${i?Z:j`<aside>
              <h2 class="t2">${We("ingredients")}</h2>
              <p class="meta">${null!==a?Be("for_servings",a):Z}</p>
              ${l}
            </aside>`}
        <section class="stage" aria-live="polite">
          ${s>0?j`<div>
                <p class="count"><b aria-hidden="true">${s}</b><span class="label" aria-hidden="true">${We("cook_of",{total:n})}</span><span class="sr">${We("cook_step",{n:s,total:n})}</span></p>
                <p class="text">${t.steps[s-1]}</p>
              </div>`:i?j`<h2 class="t1 ready">${We("cook_ready")}</h2>
                  <p class="meta">${[null!==a?Be("cook_for",a):"",n?"":We("cook_no_steps")].filter(Boolean).join(". ")}</p>
                  ${l}`:j`<p class="text">${We("cook_no_steps")}</p>`}
        </section>
      </main>
      <footer>
        <button class="btn secondary" ?disabled=${s<=this.first} @click=${()=>this.move(-1)}>${Te("back")} ${We("back")}</button>
        ${s<n?j`<button class="btn primary" @click=${()=>this.move(1)}>${We(0===s?"cook_go":"cook_next")} ${Te("arrow")}</button>`:j`<button class="btn primary" @click=${()=>this.leave(!0)}>${Te("check")} ${We("cook_done")}</button>`}
      </footer>
    </div>`}};e([Se({attribute:!1})],jn.prototype,"ref",void 0),e([ze()],jn.prototype,"step",void 0),jn=e([Ve("efa-view-cook")],jn);const Hn=(e,t,i)=>{const n=new Map;for(let s=t;s<=i;s++)n.set(e[s],s);return n},Kn=pe(class extends ue{constructor(e){if(super(e),e.type!==he)throw Error("repeat() can only be used in text expressions")}dt(e,t,i){let n;void 0===i?i=t:void 0!==t&&(n=t);const s=[],a=[];let o=0;for(const t of e)s[o]=n?n(t,o):o,a[o]=i(t,o),o++;return{values:a,keys:s}}render(e,t,i){return this.dt(e,t,i).values}update(e,[t,i,n]){const s=(e=>e._$AH)(e),{values:a,keys:o}=this.dt(t,i,n);if(!Array.isArray(s))return this.ut=o,a;const r=this.ut??=[],l=[];let c,d,h=0,p=s.length-1,u=0,f=a.length-1;for(;h<=p&&u<=f;)if(null===s[h])h++;else if(null===s[p])p--;else if(r[h]===o[u])l[u]=be(s[h],a[u]),h++,u++;else if(r[p]===o[f])l[f]=be(s[p],a[f]),p--,f--;else if(r[h]===o[f])l[f]=be(s[h],a[f]),_e(e,l[f+1],s[h]),h++,f--;else if(r[p]===o[u])l[u]=be(s[p],a[u]),_e(e,s[h],s[p]),p--,u++;else if(void 0===c&&(c=Hn(o,u,f),d=Hn(r,h,p)),c.has(r[h]))if(c.has(r[p])){const t=d.get(o[u]),i=void 0!==t?s[t]:null;if(null===i){const t=_e(e,s[h]);be(t,a[u]),l[u]=t}else l[u]=be(i,a[u]),_e(e,s[h],i),s[t]=null;u++}else ye(s[p]),p--;else ye(s[h]),h++;for(;u<=f;){const t=_e(e,l[f+1]);be(t,a[u]),l[u++]=t}for(;h<=p;){const e=s[h++];null!==e&&ye(e)}return this.ut=o,ke(e,l),K}}),Zn=128,Vn=2e3,Gn=40,Yn=1e3,Jn=99,Qn=1440,Xn=100,es=128,ts=64,is=30,ns=64;let ss=0;const as=()=>++ss,os=e=>e.split(/\s+/).filter(Boolean).join(" "),rs=e=>[...e].length,ls=e=>os(e).toLowerCase(),cs=e=>{const t=e.trim();return t?/^\d{1,6}$/.test(t)?Number(t):Number.NaN:null},ds=()=>({key:as(),amount:"",name:"",optional:!1,missing:!1}),hs=(e="")=>({key:as(),text:e}),ps=()=>({title:"",intro:"",servings:"",time:"",rows:[ds(),ds(),ds()],steps:[hs(),hs()],tags:[]}),us=e=>({title:e.title??"",intro:e.intro??"",servings:null==e.servings?"":String(e.servings),time:null==e.time?"":String(e.time),rows:(e.ingredients??[]).map(e=>({key:as(),amount:e.amount_text??"",name:e.name??"",optional:!!e.optional,missing:!!e.missing})),steps:(e.steps??[]).map(e=>hs(e)),tags:[...e.tags??[]]});function fs(e){const t=e.rows.filter(e=>os(e.name)||os(e.amount)),i=e.steps.filter(e=>os(e.text)),n=[];for(const t of e.tags.map(os).filter(Boolean))n.some(e=>e.toLowerCase()===t.toLowerCase())||n.push(t);const s=e=>{const t=cs(e);return null===t||Number.isNaN(t)?null:t};return{fields:{title:os(e.title),intro:(a=e.intro,a.replace(/\r\n?/g,"\n").trim()||null),steps:i.map(e=>os(e.text)),servings:s(e.servings),time:s(e.time),ingredients:t.map(e=>({name:os(e.name),amount_text:os(e.amount),optional:e.optional})),tags:n},rowKeys:t.map(e=>e.key),stepKeys:i.map(e=>e.key)};var a}function gs(e,t){const i=new Map,{fields:n,rowKeys:s,stepKeys:a}=fs(e),o=e=>!t||t.has(e);n.title?o("title")&&rs(n.title)>Zn&&i.set("title",{text:"e_title_long",vars:{max:Zn}}):i.set("title",{text:"e_title_empty"}),o("intro")&&rs(n.intro??"")>Vn&&i.set("intro",{text:"e_intro_long",vars:{max:Vn}});const r=cs(e.time);!o("time")||null===r||r>=0&&r<=Qn||i.set("time",{text:"e_time",vars:{max:Qn}});const l=cs(e.servings);if(!o("servings")||null===l||l>=1&&l<=Jn||i.set("servings",{text:"e_servings",vars:{max:Jn}}),o("ingredients")){n.ingredients.length>Xn&&i.set("ingredients",{text:"e_ing_many",vars:{max:Xn}});const e=new Set;n.ingredients.forEach((t,n)=>{const a=s[n];rs(t.amount_text)>ts&&i.set(`amount-${a}`,{text:"e_ing_amount_long",vars:{max:ts}}),t.name?rs(t.name)>es?i.set(`name-${a}`,{text:"e_ing_name_long",vars:{max:es}}):e.has(ls(t.name))&&i.set(`name-${a}`,{text:"e_ing_dup"}):i.set(`name-${a}`,{text:"e_ing_name"}),e.add(ls(t.name))})}return o("steps")&&(n.steps.length>Gn&&i.set("steps",{text:"e_steps_many",vars:{max:Gn}}),n.steps.forEach((e,t)=>{rs(e)>Yn&&i.set(`step-${a[t]}`,{text:"e_step_long",vars:{max:Yn}})})),o("tags")&&(n.tags.length>is?i.set("tags",{text:"tags_too_many",vars:{max:is}}):n.tags.some(e=>rs(e)>ns)&&i.set("tags",{text:"tags_too_long",vars:{max:ns}})),i}const ms=["title","intro","steps","servings","time","ingredients","tags"];function _s(e,t){return e?`eatfresh.form-draft.v1:${e}:${null===t?"neu":String(t)}`:null}const bs=e=>"string"==typeof e,vs=e=>Array.isArray(e)&&e.every(bs),ks=e=>null===e||"number"==typeof e&&Number.isFinite(e);function ys(e){if(!e||"object"!=typeof e)return!1;const t=e;return!!([t.title,t.intro,t.servings,t.time].every(bs)&&vs(t.steps)&&vs(t.tags))&&("boolean"==typeof t.photoNew&&"boolean"==typeof t.photoGone&&(!(void 0!==t.revision&&!bs(t.revision))&&(!(void 0!==t.base&&!function(e){if(!e||"object"!=typeof e)return!1;const t=e;return!(!bs(t.title)||null!==t.intro&&!bs(t.intro)||!vs(t.steps)||!vs(t.tags))&&!(!ks(t.servings)||!ks(t.time))&&Array.isArray(t.ingredients)&&t.ingredients.every(e=>{const t=e;return!!t&&"object"==typeof t&&bs(t.name)&&bs(t.amount_text)&&"boolean"==typeof t.optional})}(t.base))&&(void 0===t.request==(void 0===t.firstSent)&&(!(void 0!==t.request&&!(e=>bs(e)&&/^[A-Za-z0-9_-]{8,64}$/.test(e))(t.request))&&(!(void 0!==t.firstSent&&!bs(t.firstSent))&&(Array.isArray(t.rows)&&t.rows.every(e=>!!e&&"object"==typeof e&&bs(e.amount)&&bs(e.name)))))))))}function ws(){try{return window.sessionStorage??null}catch{return null}}function xs(e,t){if(!e)return!1;try{const i=ws();return!!i&&(i.setItem(e,JSON.stringify(t)),!0)}catch{return!1}}function $s(e){if(e)try{ws()?.removeItem(e)}catch{}}function Ss(e,t,i,n,s,a){return{title:e.title,intro:e.intro,servings:e.servings,time:e.time,rows:e.rows.map(e=>({amount:e.amount,name:e.name,optional:e.optional,missing:e.missing})),steps:e.steps.map(e=>e.text),tags:[...e.tags],photoNew:t,photoGone:i,...void 0!==n?{revision:n}:{},...void 0!==s?{base:s}:{},...void 0!==a?{request:a.request,firstSent:a.firstSent}:{}}}function zs(e){return{title:e.title,intro:e.intro,servings:e.servings,time:e.time,rows:e.rows.map(e=>({...ds(),amount:e.amount,name:e.name,optional:!!e.optional,missing:!!e.missing})),steps:e.steps.map(e=>hs(e)),tags:[...e.tags]}}let As=null;function Ps(e){if(null===e||!As||As.recipe!==e)return null;const t=As.draft;return As=null,t}const Es=(e,t)=>new Promise(i=>e.toBlob(i,"image/jpeg",t));async function Ts(e){let t;try{t=await async function(e){const t=URL.createObjectURL(e);try{const e=new Image;if(e.decoding="async",e.src=t,await e.decode(),!e.naturalWidth||!e.naturalHeight)throw new Error("empty image");return{source:e,width:e.naturalWidth,height:e.naturalHeight,free:()=>URL.revokeObjectURL(t)}}catch(e){throw URL.revokeObjectURL(t),e}}(e)}catch{try{t=await async function(e){const t=await createImageBitmap(e,{imageOrientation:"from-image"});return{source:t,width:t.width,height:t.height,free:()=>t.close()}}(e)}catch{throw{code:"photo_unreadable"}}}const i=document.createElement("canvas");try{const e=Math.min(1,1600/Math.max(t.width,t.height));i.width=Math.max(1,Math.round(t.width*e)),i.height=Math.max(1,Math.round(t.height*e));const n=i.getContext("2d");if(!n)throw{code:"photo_unreadable"};n.fillStyle="white",n.fillRect(0,0,i.width,i.height),n.imageSmoothingQuality="high",n.drawImage(t.source,0,0,i.width,i.height);for(const e of[.85,.7]){const t=await Es(i,e);if(!t)throw{code:"photo_unreadable"};if(t.size<=3145728)return t}throw{code:"photo_too_large"}}finally{t.free(),i.width=0,i.height=0}}const Rs={photo_unreadable:"photo_bad",invalid_format:"photo_bad",photo_too_large:"photo_big",photo_timeout:"photo_slow",upload_expired:"photo_expired",photo_auth:"photo_auth"};let Cs;const Ms=e=>{if(void 0===Cs&&(Cs=document.createElement("canvas").getContext("2d")),!Cs)return null;const t=getComputedStyle(e);return Cs.font=`${t.fontStyle} ${t.fontWeight} ${t.fontSize} ${t.fontFamily}`,Cs.measureText(e.value).width},Ds=(e,t)=>e.toLocaleLowerCase()===t.toLocaleLowerCase(),Fs=()=>"function"==typeof crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),e=>e.toString(16).padStart(2,"0")).join("");let qs=class extends ce{constructor(){super(),this.recipe=null,this.load="loading",this.failure=null,this.draft=ps(),this.faults=new Map,this.photo={kind:"none"},this.photoBusy=!1,this.saving=!1,this.conflict=!1,this.said="",this.keyboard=0,this.offer=null,this.photoAgain=!1,this.loaded=fs(ps()).fields,this.revision="",this.stored=null,this.ownTags=[],this.request=Fs(),this.firstSent=null,this.firstBlob=null,this.round=0,this.free=!1,this.photoSeq=0,this.refit=!0,this.width="",this.faultDue=!1,this.key=null,this.keepTimer=0,this.failToast=0,this.keepNow=()=>{if(window.clearTimeout(this.keepTimer),!this.key||"ready"!==this.load||this.offer||this.free)return;if(!this.dirty)return void $s(this.key);const e="none"===this.photo.kind&&!!this.stored&&null!==this.recipe,t=null!==this.recipe,i=t||null===this.firstSent?void 0:{request:this.request,firstSent:this.firstSent};xs(this.key,Ss(this.draft,"new"===this.photo.kind||this.photoAgain,e,t?this.revision:void 0,t?this.loaded:void 0,i))},this.onHidden=()=>{"hidden"===document.visibilityState&&this.keepNow()},this.guard=e=>!(!this.free&&this.dirty)||(this.saving||$i.openSheet({kind:"leave",leave:()=>{this.free=!0,this.forget(),Bt.hold(null),$i.closeSheet(),e()}}),!1),this.onUnload=e=>{!this.free&&this.dirty&&(e.preventDefault(),e.returnValue="")},this.onViewport=()=>{const e=window.visualViewport;if(!e)return;const t=Math.round(window.innerHeight-e.height-e.offsetTop);this.keyboard=t>120&&e.scale<1.02?t:0},new xi(this,wi,$i)}static{this.styles=[Re,Ce,Me,o`
      .edit {
        padding-bottom: calc(81px + var(--ef-safe-bottom));
      }
      .sheet {
        padding-bottom: 36px;
        background: var(--ef-card);
      }
      .top {
        margin-top: 22px;
      }
      .head {
        padding: 22px var(--ef-gr) 0 var(--ef-gl);
      }
      .head h1 {
        overflow-wrap: break-word;
      }
      
      .head h1:focus-visible {
        outline: none;
      }
      .part {
        padding: 0 var(--ef-gr) 0 var(--ef-gl);
      }
      section.part {
        margin-top: 38px;
      }
      section > .t2 {
        margin-bottom: 14px;
      }
      textarea {
        font: inherit;
        color: inherit;
        caret-color: var(--ef-red);
      }

      
      .f + .f {
        margin-top: 18px;
      }
      .lab {
        display: block;
        margin-bottom: 6px;
        font-size: 15px;
        line-height: 1.35;
        font-weight: 650;
      }
      .note {
        max-width: 46ch;
        margin-top: 6px;
      }
      
      .input.num {
        width: min(100%, max(112px, calc(var(--text, calc(var(--chars, 0) * 1.15ch)) + 44px)));
      }
      .input.num input {
        font-variant-numeric: tabular-nums;
      }
      .input.area {
        align-items: stretch;
        padding: 12px 14px;
      }
      .input textarea {
        flex: 1;
        min-width: 0;
        min-height: 24px;
        padding: 0;
        border: 0;
        background: none;
        color: var(--ef-ink);
        font-size: 16px;
        line-height: 1.5;
        resize: none;
        overflow: hidden;
      }
      .input textarea:focus-visible {
        outline: none;
      }
      .input textarea::placeholder {
        color: var(--ef-ink-2);
        opacity: 1;
      }
      .add {
        margin-top: 12px;
      }

      
      .hero {
        margin-top: 18px;
      }
      .pic {
        position: relative;
        background: var(--ef-ground-2);
      }
      .pic img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .hero .under {
        padding: 0 var(--ef-gr) 0 var(--ef-gl);
      }
      .pick {
        width: 100%;
        min-height: 124px;
        padding: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 14px;
        text-align: left;
      }
      .pick .words {
        display: grid;
        gap: 2px;
      }
      .pick b {
        font-size: 17px;
        font-weight: 650;
        color: var(--ef-ink);
      }
      .pic-acts {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 10px;
        margin-top: 12px;
      }
      .working {
        margin-top: 10px;
      }

      
      .cols,
      .pair {
        display: grid;
        grid-template-columns: minmax(0, 7.25rem) minmax(0, 1fr);
      }
      .cols {
        margin: 22px 48px 0 0;
      }
      .rows {
        display: grid;
        gap: 8px;
      }
      .line {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 44px;
        column-gap: 4px;
        align-items: center;
      }
      .pair {
        min-height: 52px;
        border: 2px solid var(--ef-ink);
        border-radius: 10px;
        background: var(--ef-card);
        
        overflow: hidden;
      }
      .pair:focus-within {
        outline: 3px solid var(--ef-focus, var(--ef-ink));
        outline-offset: 2px;
      }
      .pair input {
        width: 100%;
        min-width: 0;
        height: 48px;
        padding: 0 14px;
        border: 0;
        border-radius: 0;
        background: none;
        color: var(--ef-ink);
        font-size: 16px;
        font-weight: 650;
        transition: background-color 0.15s;
      }
      .pair input + input {
        border-left: 1px solid var(--ef-rule);
        font-weight: 400;
      }
      
      .pair input:focus-visible {
        outline: none;
        background: var(--ef-card-2);
      }
      .pair input::placeholder {
        color: var(--ef-ink-2);
        opacity: 1;
        font-weight: 400;
      }
      .pair.bad {
        border-color: var(--ef-danger);
      }
      .ing-row .mark {
        margin-top: 6px;
      }
      .ing-row .error {
        margin-bottom: 6px;
      }
      
      .ing-row.gone .pair {
        border-style: dashed;
      }
      
      .ing-row.gone {
        padding-bottom: 8px;
      }
      
      .gone-note {
        max-width: 46ch;
        margin-top: 22px;
        font-size: 16px;
        line-height: 1.4;
        color: var(--ef-ink-2);
      }
      .gone-note + .cols {
        margin-top: 16px;
      }

      
      .step + .step {
        margin-top: 10px;
      }
      .step-top {
        display: flex;
        align-items: center;
        min-height: 44px;
      }
      .step-top .lab {
        flex: 1;
        margin: 0;
      }
      
      .step-top .n {
        font-family: var(--ef-font-narrow);
        font-size: 30px;
        line-height: 1;
        font-weight: 800;
        font-stretch: 78%;
        font-variant-numeric: tabular-nums;
        color: var(--ef-ink);
      }

      
      .ticks {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        column-gap: 16px;
      }
      .ticks li {
        border-top: 1px solid var(--ef-rule);
      }
      .tick {
        width: 100%;
        min-height: 54px;
        padding: 6px 0;
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 17px;
        line-height: 1.25;
      }
      .tick .name {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .own {
        margin-top: 18px;
        max-width: 420px;
      }
      .own-row {
        display: flex;
        gap: 10px;
        align-items: center;
      }
      .own-row .input {
        flex: 1;
        min-width: 0;
      }
      .addtag {
        width: 52px;
        height: 52px;
        border: 2px solid var(--ef-ink);
      }
      @media (hover: hover) {
        .tick:hover {
          background: var(--ef-card-2);
        }
      }

      
      .bar {
        bottom: var(--kb, 0px);
      }
      .bar .primary {
        flex: 1;
      }
      .bar .secondary {
        min-height: 56px;
      }
      .ask {
        flex: 1;
        display: grid;
        gap: 10px;
      }
      .ask p {
        max-width: 60ch;
        font-size: 16px;
        line-height: 1.35;
        font-weight: 600;
      }
      .ask p:focus-visible {
        outline: none;
      }
      
      .ask .aside {
        font-weight: 400;
      }
      .ask div {
        display: flex;
        gap: 10px;
      }
      
      .typing .bar {
        padding-top: 6px;
        padding-bottom: 6px;
      }
      .typing .bar .btn {
        min-height: 44px;
      }

      
      .gone-page {
        display: grid;
        gap: 16px;
        justify-items: start;
        padding: 20px var(--ef-gr) 44px var(--ef-gl);
      }
      .wait-photo {
        margin-top: 18px;
        aspect-ratio: 4 / 3;
      }
      .wait {
        display: grid;
        gap: 18px;
        padding: 22px var(--ef-gr) 40px var(--ef-gl);
      }
      .wait .skel {
        height: 52px;
      }
      .wait .skel.short {
        width: 46%;
      }
      .form {
        display: contents;
      }
      
      .form.held > * {
        opacity: 0.4;
      }

      
      .tablet.edit {
        padding: 28px var(--ef-gr) calc(112px + var(--ef-safe-bottom)) var(--ef-gl);
      }
      .tablet .sheet {
        max-width: 860px;
        margin: 0 auto;
        border-top: var(--ef-edge, 4px) solid var(--ef-linen);
      }
      .tablet .head,
      .tablet .part,
      .tablet .hero .under {
        padding-left: 28px;
        padding-right: 28px;
      }
      .tablet .head {
        padding-top: 28px;
      }
      .tablet .gone-page,
      .tablet .wait {
        padding: 20px 28px 12px;
      }
      .tablet .wait-photo {
        aspect-ratio: 16 / 9;
      }
      .tablet .sheet {
        padding-bottom: 40px;
      }
      .tablet .cols,
      .tablet .pair,
      .desk .cols,
      .desk .pair {
        grid-template-columns: minmax(0, 9.5rem) minmax(0, 1fr);
      }
      .tablet .ticks {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        column-gap: 24px;
      }
      .tablet .bar {
        padding-left: max(var(--ef-gl), calc(50% - 430px));
        padding-right: max(var(--ef-gr), calc(50% - 430px));
      }

      
      .desk.edit {
        max-width: var(--ef-max);
        margin: 0 auto;
        padding: 32px var(--ef-gr) calc(128px + var(--ef-safe-bottom)) var(--ef-gl);
      }
      .desk .sheet {
        border-top: var(--ef-edge, 5px) solid var(--ef-linen);
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
        grid-template-areas: "hero head" "hero top" "ing steps" "tags tags";
        grid-template-rows: auto 1fr auto auto;
        column-gap: 48px;
        padding-bottom: 48px;
      }
      .desk .sheet.plain {
        display: block;
        padding: 0 44px 40px;
      }
      .desk .hero {
        grid-area: hero;
        margin-top: 0;
      }
      .desk .hero .under {
        padding: 0 0 0 44px;
      }
      .desk .hero.open .under {
        padding-top: 36px;
      }
      .desk .pick {
        min-height: 0;
        aspect-ratio: 16 / 9;
      }
      .desk .head {
        grid-area: head;
        padding: 30px 44px 0 0;
      }
      .desk .plain .head {
        padding-right: 0;
      }
      .desk .ask p {
        max-width: none;
      }
      .desk .top {
        grid-area: top;
        margin-top: 24px;
        padding: 0 44px 0 0;
      }
      .desk .part {
        padding: 0;
      }
      .desk .ing {
        grid-area: ing;
        margin-top: 44px;
        padding-left: 44px;
      }
      .desk .steps {
        grid-area: steps;
        margin-top: 44px;
        padding-right: 44px;
      }
      .desk .tags {
        grid-area: tags;
        margin-top: 48px;
        padding: 0 44px;
      }
      .desk .ticks {
        grid-template-columns: repeat(5, minmax(0, 1fr));
        column-gap: 28px;
      }
      .desk .gone-page {
        padding: 20px 0 12px;
      }
      .desk .wait-photo {
        grid-area: hero;
        margin-top: 0;
      }
      .desk .wait {
        grid-area: top;
        align-content: start;
        padding: 24px 44px 12px 0;
      }
      .desk .bar {
        padding-left: max(var(--ef-gl), calc(50% - var(--ef-max) / 2 + var(--ef-gl)));
        padding-right: max(var(--ef-gr), calc(50% - var(--ef-max) / 2 + var(--ef-gr)));
      }
      .desk .bar .primary {
        flex: 0 0 auto;
        min-width: 300px;
      }
      .desk .ask {
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: 24px;
      }
      .desk .ask .primary {
        min-width: 0;
      }
    `]}connectedCallback(){super.connectedCallback(),Bt.hold(this.guard),window.addEventListener("beforeunload",this.onUnload),window.visualViewport?.addEventListener("resize",this.onViewport),window.visualViewport?.addEventListener("scroll",this.onViewport),window.addEventListener("pagehide",this.keepNow),document.addEventListener("visibilitychange",this.onHidden),this.start()}disconnectedCallback(){super.disconnectedCallback(),this.keepNow(),window.removeEventListener("pagehide",this.keepNow),document.removeEventListener("visibilitychange",this.onHidden),Bt.hold(null),window.removeEventListener("beforeunload",this.onUnload),window.visualViewport?.removeEventListener("resize",this.onViewport),window.visualViewport?.removeEventListener("scroll",this.onViewport),this.photoSeq+=1,this.dropPhoto()}willUpdate(){$i.layout!==this.width&&(this.width=$i.layout,this.refit=!0)}updated(e){if(this.refit){this.refit=!1;for(const e of this.renderRoot.querySelectorAll("textarea"))this.fit(e)}for(const e of this.renderRoot.querySelectorAll(".input.num input")){const t=Ms(e);null!==t&&e.parentElement.style.setProperty("--text",`${Math.ceil(t)}px`)}e.has("keyboard")&&this.keyboard>0&&this.keepInSight(),(e.has("draft")||e.has("photo"))&&this.keepSoon(),this.faultDue&&!this.saving&&(this.faultDue=!1,this.showFault())}async start(){if(this.round+=1,this.key=_s(Pe.hass?.user?.id,this.recipe),null===this.recipe)return this.request=Fs(),this.firstSent=null,this.firstBlob=null,this.draft=ps(),this.loaded=fs(this.draft).fields,this.offer=null,this.photoAgain=!1,this.load="ready",void this.findDraft();this.load="loading",this.failure=null;const e=await wi.recipeForm(this.recipe);return this.isConnected?e.ok?void this.take(e.value):(this.failure=e.failure,void(this.load="error")):void 0}take(e){this.dropPhoto(),this.draft=us(e),this.loaded=fs(this.draft).fields,this.revision=e.revision,this.stored=ui(e),this.photo=this.stored?{kind:"stored"}:{kind:"none"},this.faults=new Map,this.ownTags=[],this.conflict=!1,this.offer=null,this.photoAgain=!1,this.said="",this.refit=!0,this.load="ready",this.findDraft()}findDraft(){const e=Ps(this.recipe);if(e)return this.apply(e,!1),void $i.say(We("new_known_edit"));const t=function(e){if(!e)return null;try{const t=ws()?.getItem(e);if(!t)return null;const i=JSON.parse(t);if(ys(i))return i;ws()?.removeItem(e)}catch{}return null}(this.key);if(!t)return;const i=null!==this.recipe&&t.base?t.base:this.loaded;t.photoNew||t.photoGone||JSON.stringify(fs(zs(t)).fields)!==JSON.stringify(i)?(this.offer=t,this.updateComplete.then(()=>this.renderRoot.querySelector(".ask p")?.focus({preventScroll:!0}))):$s(this.key)}apply(e,t){this.draft=zs(e),null!==this.recipe&&t&&(e.revision&&(this.revision=e.revision),e.base&&(this.loaded=e.base)),null===this.recipe&&t&&e.request&&e.firstSent&&(this.request=e.request,this.firstSent=e.firstSent,this.firstBlob=null),e.photoGone&&null!==this.recipe&&"none"!==this.photo.kind&&(this.dropPhoto(),this.photo={kind:"none"}),this.photoAgain=e.photoNew,this.faults=new Map,this.offer=null,this.refit=!0}restore(){this.offer&&(this.apply(this.offer,!0),this.said=We("draft_restored"),this.focusField("f-title"))}discardKept(){this.offer=null,$s(this.key),this.updateComplete.then(()=>this.renderRoot.querySelector("h1")?.focus())}keepSoon(){window.clearTimeout(this.keepTimer),this.keepTimer=window.setTimeout(this.keepNow,400)}forget(){window.clearTimeout(this.keepTimer),$s(this.key),this.failToast&&$i.toast?.id===this.failToast&&$i.hush(),this.failToast=0}photoChange(){return"new"===this.photo.kind?{token:this.photo.token}:"none"===this.photo.kind&&this.stored&&null!==this.recipe?{remove:!0}:void 0}get dirty(){return"ready"===this.load&&(!!this.photoChange()||JSON.stringify(fs(this.draft).fields)!==JSON.stringify(this.loaded))}get home(){return null===this.recipe?{name:"rezepte"}:{name:"rezept",ref:Ct(this.recipe)}}cancel(){Bt.close(this.home)}keepInSight(){this.updateComplete.then(()=>{const e=this.renderRoot.querySelector("input:focus, textarea:focus"),t=this.renderRoot.querySelector(".bar");if(!e||!t)return;const i=e.getBoundingClientRect().bottom+12-t.getBoundingClientRect().top;i>0&&Pe.scrollTo(Pe.scrollY()+i)})}set(e,...t){this.draft={...this.draft,...e},this.clear(...t)}clear(...e){if(!e.some(e=>this.faults.has(e)))return;const t=new Map(this.faults);for(const i of e)t.delete(i);this.faults=t}fit(e){e.style.height="auto",e.style.height=`${e.scrollHeight}px`}focusField(e){this.updateComplete.then(()=>this.renderRoot.querySelector(`#${e}`)?.focus())}setRow(e,t){this.set({rows:this.draft.rows.map(i=>i.key===e?{...i,...t}:i)},`amount-${e}`,`name-${e}`,"ingredients")}addRow(){if(this.draft.rows.length>=Xn)return void(this.faults=new Map(this.faults).set("ingredients",{text:"e_ing_many",vars:{max:Xn}}));const e=ds();this.set({rows:[...this.draft.rows,e]},"ingredients"),this.focusField(`f-amount-${e.key}`)}removeRow(e){const t=this.draft.rows.findIndex(t=>t.key===e);if(t<0)return;const i=this.draft.rows[t],n=this.draft.rows[t+1]??this.draft.rows[t-1];this.set({rows:this.draft.rows.filter(t=>t.key!==e)},`amount-${e}`,`name-${e}`,"ingredients"),this.focusField(n?`x-row-${n.key}`:"add-row"),(os(i.name)||os(i.amount))&&$i.say(We("ing_removed"),{label:We("undo"),run:()=>{if(!this.isConnected||this.draft.rows.some(t=>t.key===e))return;const n=[...this.draft.rows];n.splice(Math.min(t,n.length),0,i),this.set({rows:n}),this.focusField(`f-name-${e}`)}})}rowKey(e,t,i){if("Enter"!==e.key||e.isComposing)return;if(e.preventDefault(),"amount"===i)return void this.focusField(`f-name-${t.key}`);const n=this.draft.rows[this.draft.rows.findIndex(e=>e.key===t.key)+1];n?this.focusField(`f-amount-${n.key}`):this.addRow()}setStep(e,t){this.set({steps:this.draft.steps.map(i=>i.key===e?{...i,text:t}:i)},`step-${e}`,"steps")}addStep(){if(this.draft.steps.length>=Gn)return void(this.faults=new Map(this.faults).set("steps",{text:"e_steps_many",vars:{max:Gn}}));const e=hs();this.set({steps:[...this.draft.steps,e]},"steps"),this.focusField(`f-step-${e.key}`)}removeStep(e){const t=this.draft.steps.findIndex(t=>t.key===e);if(t<0)return;const i=this.draft.steps[t],n=this.draft.steps[t+1]??this.draft.steps[t-1];this.set({steps:this.draft.steps.filter(t=>t.key!==e)},`step-${e}`,"steps"),this.focusField(n?`x-step-${n.key}`:"add-step"),os(i.text)&&$i.say(We("step_removed"),{label:We("undo"),run:()=>{if(!this.isConnected||this.draft.steps.some(t=>t.key===e))return;const n=[...this.draft.steps];n.splice(Math.min(t,n.length),0,i),this.refit=!0,this.set({steps:n}),this.focusField(`f-step-${e}`)}})}moveStep(e,t){const i=[...this.draft.steps],n=i.findIndex(t=>t.key===e),s=n+t;if(n<0||s<0||s>=i.length)return;[i[n],i[s]]=[i[s],i[n]],this.set({steps:i}),this.said=We("step_moved",{n:s+1});const a=t<0?0===s?"down":"up":s===i.length-1?"up":"down";this.focusField(`${a}-step-${e}`)}stepKey(e,t){if("Enter"!==e.key||e.isComposing)return;e.preventDefault();const i=this.draft.steps[this.draft.steps.findIndex(e=>e.key===t.key)+1];i?this.focusField(`f-step-${i.key}`):this.addStep()}stepPaste(e,t){const i=(e.clipboardData?.getData("text/plain")??"").split(/\r?\n/).map(e=>os(e.replace(/^\s*(?:\d{1,2}[.):]|[-–•*])\s+/,""))).filter(Boolean);if(i.length<2)return;e.preventDefault();const n=e.target,s=n.value.slice(0,n.selectionStart),a=n.value.slice(n.selectionEnd),o=[...i];o[0]=`${s}${o[0]}`,o[o.length-1]=`${o[o.length-1]}${a}`;const r=this.draft.steps.findIndex(e=>e.key===t.key),l=Gn-(this.draft.steps.length-1),c=o.slice(0,Math.max(1,l)).map((e,i)=>0===i?{...t,text:e}:hs(e)),d=[...this.draft.steps];d.splice(r,1,...c),this.refit=!0,this.set({steps:d},`step-${t.key}`),this.focusField(`f-step-${c[c.length-1].key}`)}toggleTag(e){const t=this.draft.tags,i=t.some(t=>Ds(t,e));!i&&t.length>=is?this.faults=new Map(this.faults).set("tags",{text:"tags_too_many",vars:{max:is}}):this.set({tags:i?t.filter(t=>!Ds(t,e)):[...t,e]},"tags")}addTag(){const e=this.renderRoot.querySelector("#f-tag");if(!e)return;const t=os(e.value);if(e.focus(),!t)return;if(rs(t)>ns)return void(this.faults=new Map(this.faults).set("tags",{text:"tags_too_long",vars:{max:ns}}));const i=[...wi.allTags,...this.draft.tags,...this.ownTags].find(e=>Ds(e,t))??t;this.ownTags.some(e=>Ds(e,i))||(this.ownTags=[...this.ownTags,i]),this.draft.tags.some(e=>Ds(e,i))?this.requestUpdate():this.toggleTag(i),this.faults.has("tags")||(e.value="")}dropPhoto(){"new"===this.photo.kind&&URL.revokeObjectURL(this.photo.url)}photoFault(e){this.faults=new Map(this.faults).set("photo",{text:Rs[e]??"photo_failed"})}async onFile(){const e=this.file.files?.[0];if(this.file.value="",!e)return;const t=++this.photoSeq;let i;this.photoBusy=!0,this.clear("photo");try{i=await Ts(e)}catch(e){if(t!==this.photoSeq)return;return this.photoBusy=!1,this.photoFault(e?.code??"photo_unreadable"),void(this.said=We(this.faults.get("photo")?.text??"photo_failed"))}const n=await wi.uploadPhoto(i);if(t===this.photoSeq){if(this.photoBusy=!1,!n.ok)return this.photoFault(n.failure.code),void(this.said=We(this.faults.get("photo")?.text??"photo_failed"));this.dropPhoto(),this.photo={kind:"new",url:URL.createObjectURL(i),blob:i,token:n.value.photo_token,at:Date.now()},this.photoAgain=!1,this.focusField("photo-change")}}removePhoto(){this.photoSeq+=1,this.photoBusy=!1,this.dropPhoto(),this.photo={kind:"none"},this.clear("photo"),this.focusField("photo-pick")}async again(){if("new"!==this.photo.kind)return!1;const{blob:e,url:t}=this.photo,i=await wi.uploadPhoto(e);return i.ok?(this.photo={kind:"new",url:t,blob:e,token:i.value.photo_token,at:Date.now()},!0):(this.photoFault("upload_expired"===i.failure.code?"upload_expired":i.failure.code),!1)}toFault(){this.faultDue=!0,this.requestUpdate()}showFault(){const e=this.renderRoot.querySelector("[data-fault]"),t=[...this.renderRoot.querySelectorAll(".error")].map(e=>e.textContent?.replace(/\s+/g," ").trim()??"");this.said=t.length>1?We("e_several",{n:t.length,first:t[0]}):t[0]??"",e&&(e.scrollIntoView({block:"center"}),e.focus({preventScroll:!0}))}changesOf(e){const t=function(e,t){const i={};for(const n of ms)JSON.stringify(e[n])!==JSON.stringify(t[n])&&(i[n]=t[n]);return i}(this.loaded,e.fields);return!t.ingredients&&this.draft.rows.some(e=>e.missing&&os(e.name))&&(t.ingredients=e.fields.ingredients),t}checkDraft(){if(null===this.recipe)return gs(this.draft);const e=Object.keys(this.changesOf(fs(this.draft)));return gs(this.draft,new Set(e.filter(e=>ms.includes(e))))}get live(){return this.isConnected&&!this.free}async save(){if(this.live&&!this.saving&&!this.photoBusy&&"ready"===this.load&&!this.offer)if(this.faults=this.checkDraft(),this.faults.size)this.toFault();else{this.said="",this.saving=!0;try{if("new"===this.photo.kind&&Date.now()-this.photo.at>54e4&&!await this.again())return void this.toFault();if(!this.live)return;null===this.recipe?await this.create(fs(this.draft)):await this.change(this.recipe,fs(this.draft))}finally{this.saving=!1}}}refused(e,t){const i=function(e,t){const i=e.where??{},n=void 0!==i.index&&/^\d+$/.test(i.index)?Number(i.index):null,s=null!==n?t.rowKeys[n]:void 0;if("duplicate_ingredient"===e.code)return void 0===s?null:{at:`name-${s}`,fault:{text:"e_ing_dup"}};if("invalid_recipe"!==e.code)return null;switch(i.field){case"title":return{at:"title",fault:t.fields.title?{text:"e_title_long",vars:{max:Zn}}:{text:"e_title_empty"}};case"intro":return{at:"intro",fault:{text:"e_intro_long",vars:{max:Vn}}};case"time":return{at:"time",fault:{text:"e_time",vars:{max:Qn}}};case"servings":return{at:"servings",fault:{text:"e_servings",vars:{max:Jn}}};case"steps":{const e=null!==n?t.stepKeys[n]:void 0;return void 0===e?{at:"steps",fault:{text:"e_steps_many",vars:{max:Gn}}}:{at:`step-${e}`,fault:{text:"e_step_long",vars:{max:Yn}}}}case"ingredients":return void 0===s?{at:"ingredients",fault:{text:"e_ing_many",vars:{max:Xn}}}:{at:`name-${s}`,fault:{text:"e_ing_bad"}};case"tags":return{at:"tags",fault:{text:"tags_too_many",vars:{max:is}}};default:return null}}(e,t);return!!i&&(this.faults=new Map(this.faults).set(i.at,i.fault),this.toFault(),!0)}async change(e,t,i=!1){const n=this.changesOf(t),s=this.photoChange();if(s&&(n.photo=s),!Object.keys(n).length)return this.free=!0,this.forget(),Bt.hold(null),void Bt.close(this.home);const a=await wi.updateRecipe(e,this.revision,n);if(a.ok&&(this.free=!0,this.forget()),!this.isConnected)return;if(a.ok){const{undo_token:t,photo_missing:i}=a.value;return Bt.hold(null),$i.say(We(i?"edit_saved_no_photo":"edit_saved"),t?{label:We("undo"),run:async()=>{const i=await wi.undoUpdate(e,t);i.ok?$i.say(We(i.value.photo_missing?"edit_undone_no_photo":"edit_undone")):"undo_expired"===i.failure.code?$i.fail(We("undo_expired")):"recipe_changed"===i.failure.code?$i.fail(We("undo_changed")):$i.fail(Pi("link_undo_failed",i.failure))}}:void 0),void Bt.close(this.home)}const o=a.failure;if("recipe_changed"===o.code)return this.conflict=!0,void this.updateComplete.then(()=>this.renderRoot.querySelector(".ask p")?.focus());if("upload_expired"===o.code)return!i&&await this.again()?this.change(e,t,!0):(this.faults.has("photo")||this.photoFault("upload_expired"),void this.toFault());if(!this.refused(o,t))if("not_found"!==o.code){if("kitchenowl_error"===o.code){const t=await wi.recipeForm(e);t.ok&&this.isConnected&&this.wrotePart(n,t.value)&&(this.revision=t.value.revision)}this.failToast=$i.fail(Pi("edit_failed",o),{label:We("retry"),run:()=>this.save()})}else $i.fail(We("recipe_gone"))}wrotePart(e,t){const i=fs(us(t)).fields;let n=!1;for(const t of ms){const s=JSON.stringify(this.loaded[t]),a=JSON.stringify(i[t]);if(a!==s){if(!(t in e)||a!==JSON.stringify(e[t]))return!1;n=!0}}return n}async create(e,t){const i=function(e){const t={title:e.title};return e.intro&&(t.intro=e.intro),e.steps.length&&(t.steps=e.steps),null!==e.servings&&(t.servings=e.servings),null!==e.time&&(t.time=e.time),e.ingredients.length&&(t.ingredients=e.ingredients),e.tags.length&&(t.tags=e.tags),t}(e.fields);"new"===this.photo.kind&&(i.photo={token:this.photo.token});const n=JSON.stringify({...i,photo:void 0}),s="new"===this.photo.kind?this.photo.blob:null;t||(null===this.firstSent&&(this.firstSent=n,this.firstBlob=s,this.keepNow()),t={request:this.request,firstSent:this.firstSent,firstBlob:this.firstBlob,round:this.round});const{request:a,firstSent:o,firstBlob:r}=t,l=await wi.createRecipe(a,i);if(l.ok&&(this.free=!0,this.forget()),l.ok&&!l.value.created&&(n!==o||s!==r)){const e=l.value.kitchenowl_id,t=null!==s&&(s!==r||!!l.value.photo_missing),i=Ss(this.draft,t,null===s&&null!==r);return this.isConnected?(Bt.hold(null),As={recipe:e,draft:i},void Bt.replace({name:"aendern",id:e},!0)):void xs(_s(Pe.hass?.user?.id,e),i)}if(!this.isConnected)return;if(l.ok){const{kitchenowl_id:e,photo_missing:t}=l.value;Bt.hold(null);const i=t?"new_saved_no_photo":"new_saved";return $i.say(We(i),{label:We("undo"),run:async()=>{const t=await wi.setSaved(Ct(e),!1);t.ok?$i.say(We("link_undone")):$i.fail(Pi("link_undo_failed",t.failure))}}),void Bt.replace({name:"rezept",ref:Ct(e)},!0)}if(t.round!==this.round)return;const c=l.failure;if("upload_expired"===c.code)return!t.retried&&await this.again()?this.create(e,{...t,retried:!0}):(this.faults.has("photo")||this.photoFault("upload_expired"),void this.toFault());this.refused(c,e)||(this.failToast=$i.fail(Pi("edit_failed",c),{label:We("retry"),run:()=>this.save()}))}async overwrite(){if(!this.live||this.saving||this.photoBusy||null===this.recipe)return;const e=this.recipe,t=this.checkDraft();if(t.size)return this.faults=t,void this.toFault();this.saving=!0;try{const t=await wi.recipeForm(e);if(!this.live)return;if(!t.ok)return void $i.fail(it(t.failure,"recipe_failed"),{label:We("retry"),run:()=>this.overwrite()});this.revision=t.value.revision,this.conflict=!1,await this.change(e,fs(this.draft))}finally{this.saving=!1}}reload(){this.saving||($s(this.key),this.conflict=!1,this.photoSeq+=1,this.photoBusy=!1,this.start().then(()=>this.renderRoot.querySelector("h1")?.focus()))}fault(e){const t=this.faults.get(e);return t?j`<p class="error" id="e-${e}">${Te("x","s")}<span>${We(t.text,t.vars)}</span></p>`:Z}hero(e){const t="tablet"===e?"16 / 9":"4 / 3",i=this.photo,n="new"===i.kind||"stored"===i.kind&&!!this.stored,s="new"===i.kind?j`<div class="pic" style="aspect-ratio: ${t}" role="img" aria-label=${We("photo_shown")}><img src=${i.url} alt="" draggable="false" /></div>`:n?j`<div role="img" aria-label=${We("photo_shown")}><efa-photo .photo=${this.stored} ratio=${t} sizes=${"desk"===e?"50vw":"100vw"} eager></efa-photo></div>`:Z,a=this.faults.has("photo");return j`<section class="hero ${n?"":"open"}" aria-label=${We("photo_label")}>
      ${s}
      <div class="under">
        ${n?j`<div class="pic-acts">
              <button type="button" class="btn secondary small" id="photo-change" ?disabled=${this.photoBusy} ?data-fault=${a} aria-describedby=${a?"e-photo":Z} @click=${()=>this.file.click()}>
                ${We("photo_change")}
              </button>
              <button type="button" class="btn quiet small" ?disabled=${this.photoBusy} @click=${()=>this.removePhoto()}>${We("photo_remove")}</button>
            </div>`:j`<button type="button" class="slot pick" id="photo-pick" ?disabled=${this.photoBusy} ?data-fault=${a} aria-describedby=${a?"e-photo":Z} @click=${()=>this.file.click()}>
              ${Te("photo")}
              <span class="words"><b>${We("photo_add")}</b><span class="meta">${We("photo_add_hint")}</span></span>
            </button>`}
        ${this.photoBusy?j`<p class="meta working" role="status">${We("photo_busy")}</p>`:Z} ${this.fault("photo")}
        ${this.photoAgain&&"new"!==i.kind&&!this.photoBusy?j`<p class="meta working" id="h-photo-again">${We("draft_photo_again")}</p>`:Z}
        <input type="file" accept="image/*" hidden @change=${()=>this.onFile()} />
      </div>
    </section>`}top(){const e=this.draft,t=e=>this.faults.has(e);return j`<div class="part">
      <div class="f">
        <label class="lab" for="f-title">${We("f_title")}</label>
        <label class="input ${t("title")?"bad":""}" for="f-title">
          <input
            id="f-title"
            type="text"
            autocomplete="off"
            enterkeyhint="next"
            aria-required="true"
            aria-invalid=${t("title")?"true":"false"}
            aria-describedby=${t("title")?"e-title":Z}
            ?data-fault=${t("title")}
            .value=${e.title}
            @input=${e=>this.set({title:e.target.value},"title")}
            @keydown=${e=>{"Enter"!==e.key||e.isComposing||(e.preventDefault(),this.focusField("f-intro"))}}
          />
        </label>
        ${this.fault("title")}
      </div>
      <div class="f">
        <label class="lab" for="f-intro">${We("f_intro")}</label>
        <label class="input area ${t("intro")?"bad":""}" for="f-intro">
          <textarea
            id="f-intro"
            rows="2"
            aria-invalid=${t("intro")?"true":"false"}
            aria-describedby=${t("intro")?"e-intro h-intro":"h-intro"}
            ?data-fault=${t("intro")}
            .value=${e.intro}
            @input=${e=>{const t=e.target;this.fit(t),this.set({intro:t.value},"intro")}}
          ></textarea>
        </label>
        ${this.fault("intro")}
        <p class="meta note" id="h-intro">${We("f_intro_hint")}</p>
      </div>
      <div class="f">
        <label class="lab" for="f-time">${We("f_time")}</label>
        <label class="input num ${t("time")?"bad":""}" for="f-time" style="--chars: ${[...e.time].length}">
          <input
            id="f-time"
            type="text"
            inputmode="numeric"
            pattern="[0-9]*"
            autocomplete="off"
            enterkeyhint="next"
            aria-invalid=${t("time")?"true":"false"}
            aria-describedby=${t("time")?"e-time":Z}
            ?data-fault=${t("time")}
            .value=${e.time}
            @input=${e=>this.set({time:e.target.value},"time")}
          />
        </label>
        ${this.fault("time")}
      </div>
    </div>`}ingredients(){const e=this.draft,t=e=>this.faults.has(e),i=e.rows.filter(e=>e.missing).length,n=e.rows.every(e=>!e.name&&!e.amount);return j`<section class="part ing" aria-labelledby="h-ing">
      <h2 class="t2" id="h-ing">${We("ingredients")}</h2>
      <div class="f">
        <label class="lab" for="f-servings">${We("f_servings")}</label>
        <label class="input num ${t("servings")?"bad":""}" for="f-servings" style="--chars: ${[...e.servings].length}">
          <input
            id="f-servings"
            type="text"
            inputmode="numeric"
            pattern="[0-9]*"
            autocomplete="off"
            enterkeyhint="next"
            aria-invalid=${t("servings")?"true":"false"}
            aria-describedby=${t("servings")?"e-servings h-servings":"h-servings"}
            ?data-fault=${t("servings")}
            .value=${e.servings}
            @input=${e=>this.set({servings:e.target.value},"servings")}
          />
        </label>
        ${this.fault("servings")}
        <p class="meta note" id="h-servings">${We("f_servings_hint")}</p>
      </div>
      ${i?j`<p class="gone-note">${Be("ing_gone",i)}</p>`:Z}
      ${e.rows.length?j`<div class="cols" aria-hidden="true"><span class="lab">${We("col_amount")}</span><span class="lab">${We("col_name")}</span></div>`:Z}
      <ul class="rows">
        ${Kn(e.rows,e=>e.key,(e,i)=>{const s=i+1,a=t(`amount-${e.key}`),o=t(`name-${e.key}`),r=[o?`e-name-${e.key}`:"",e.missing?`m-${e.key}`:""].filter(Boolean).join(" ");return j`<li class="ing-row ${e.missing?"gone":""}">
              <div class="line">
                <div class="pair ${a||o?"bad":""}">
                  <input
                    id="f-amount-${e.key}"
                    type="text"
                    autocomplete="off"
                    autocapitalize="off"
                    enterkeyhint="next"
                    aria-label=${We("ing_amount",{n:s})}
                    aria-invalid=${a?"true":"false"}
                    aria-describedby=${a?`e-amount-${e.key}`:Z}
                    ?data-fault=${a}
                    placeholder=${n&&0===i?We("ing_amount_example"):""}
                    .value=${e.amount}
                    @input=${t=>this.setRow(e.key,{amount:t.target.value})}
                    @keydown=${t=>this.rowKey(t,e,"amount")}
                  />
                  <input
                    id="f-name-${e.key}"
                    type="text"
                    autocomplete="off"
                    enterkeyhint="next"
                    aria-label=${We("ing_name",{n:s})}
                    aria-invalid=${o?"true":"false"}
                    aria-describedby=${r||Z}
                    ?data-fault=${o}
                    placeholder=${n&&0===i?We("ing_name_example"):""}
                    .value=${e.name}
                    @input=${t=>this.setRow(e.key,{name:t.target.value})}
                    @keydown=${t=>this.rowKey(t,e,"name")}
                  />
                </div>
                <button type="button" class="icon-btn" id="x-row-${e.key}" aria-label=${os(e.name)?We("ing_remove_named",{name:os(e.name)}):We("ing_remove",{n:s})} @click=${()=>this.removeRow(e.key)}>
                  ${Te("x")}
                </button>
              </div>
              ${e.missing?j`<p class="label mark" id="m-${e.key}">${We("ing_gone_mark")}</p>`:Z} ${this.fault(`amount-${e.key}`)} ${this.fault(`name-${e.key}`)}
            </li>`})}
      </ul>
      <button type="button" class="btn secondary small add" id="add-row" ?data-fault=${t("ingredients")} aria-describedby=${t("ingredients")?"e-ingredients":Z} @click=${()=>this.addRow()}>
        ${Te("plus","s")} ${We("ing_add")}
      </button>
      ${this.fault("ingredients")}
    </section>`}steps(){const e=this.draft,t=e=>this.faults.has(e);return j`<section class="part steps" aria-labelledby="h-steps">
      <h2 class="t2" id="h-steps">${We("method")}</h2>
      <ol>
        ${Kn(e.steps,e=>e.key,(i,n)=>{const s=n+1,a=t(`step-${i.key}`);return j`<li class="step">
              <div class="step-top">
                <label class="lab" for="f-step-${i.key}"><span class="n" aria-hidden="true">${s}</span><span class="sr">${We("step_label",{n:s})}</span></label>
                <button type="button" class="icon-btn" id="up-step-${i.key}" aria-label=${We("step_up",{n:s})} ?disabled=${0===n} @click=${()=>this.moveStep(i.key,-1)}>${Te("up")}</button>
                <button type="button" class="icon-btn" id="down-step-${i.key}" aria-label=${We("step_down",{n:s})} ?disabled=${n===e.steps.length-1} @click=${()=>this.moveStep(i.key,1)}>
                  ${Te("down")}
                </button>
                <button type="button" class="icon-btn" id="x-step-${i.key}" aria-label=${We("step_remove",{n:s})} @click=${()=>this.removeStep(i.key)}>${Te("x")}</button>
              </div>
              <label class="input area ${a?"bad":""}" for="f-step-${i.key}">
                <textarea
                  id="f-step-${i.key}"
                  rows="2"
                  enterkeyhint="next"
                  aria-invalid=${a?"true":"false"}
                  aria-describedby=${a?`e-step-${i.key}`:Z}
                  ?data-fault=${a}
                  .value=${i.text}
                  @input=${e=>{const t=e.target;this.fit(t),this.setStep(i.key,t.value)}}
                  @keydown=${e=>this.stepKey(e,i)}
                  @paste=${e=>this.stepPaste(e,i)}
                ></textarea>
              </label>
              ${this.fault(`step-${i.key}`)}
            </li>`})}
      </ol>
      <button type="button" class="btn secondary small add" id="add-step" ?data-fault=${t("steps")} aria-describedby=${t("steps")?"e-steps":Z} @click=${()=>this.addStep()}>
        ${Te("plus","s")} ${We("step_add")}
      </button>
      ${this.fault("steps")}
    </section>`}tags(){const e=this.draft.tags,t=wi.order([...new Set([...wi.allTags,...e,...this.ownTags])]),i=this.faults.has("tags");return j`<section class="part tags" aria-labelledby="h-tags">
      <h2 class="t2" id="h-tags">${We("tags_title")}</h2>
      ${t.length?j`<ul class="ticks">
            ${t.map(t=>{const i=e.some(e=>Ds(e,t));return j`<li>
                <button type="button" class="tick ${i?"on":""}" role="checkbox" aria-checked=${i?"true":"false"} @click=${()=>this.toggleTag(t)}>
                  <span class="box">${i?Te("check","s"):Z}</span><span class="name">${t}</span>
                </button>
              </li>`})}
          </ul>`:wi.tagsSettled?Z:j`${tn()}
              <div class="skel" style="height: 108px" aria-hidden="true"></div>`}
      <div class="f own">
        <label class="lab" for="f-tag">${We("tags_own")}</label>
        <div class="own-row">
          <label class="input ${i?"bad":""}" for="f-tag">
            <input
              id="f-tag"
              type="text"
              placeholder=${We("tags_own_placeholder")}
              autocomplete="off"
              enterkeyhint="done"
              aria-invalid=${i?"true":"false"}
              aria-describedby=${i?"e-tags":Z}
              ?data-fault=${i}
              @keydown=${e=>{"Enter"!==e.key||e.isComposing||(e.preventDefault(),this.addTag())}}
              @input=${()=>this.clear("tags")}
            />
          </label>
          <button type="button" class="icon-btn addtag" aria-label=${We("tags_add")} @click=${()=>this.addTag()}>${Te("plus")}</button>
        </div>
        ${this.fault("tags")}
      </div>
    </section>`}bar(){return this.offer?j`<div class="bar safe">
        <div class="ask">
          <p role="alert" tabindex="-1">${We("draft_ask")}${this.offer.photoNew?j` <span class="aside">${We("draft_photo")}</span>`:Z}</p>
          <div>
            <button type="button" class="btn primary" @click=${()=>this.restore()}>${We("draft_restore")}</button>
            <button type="button" class="btn secondary" @click=${()=>this.discardKept()}>${We("draft_discard")}</button>
          </div>
        </div>
      </div>`:this.conflict?j`<div class="bar safe">
        <div class="ask">
          <p role="alert" tabindex="-1">${We("changed_ask")}</p>
          <div>
            <button type="button" class="btn primary" ?disabled=${this.saving||this.photoBusy} @click=${()=>this.overwrite()}>${this.saving?We("saving"):We("changed_save")}</button>
            <button type="button" class="btn secondary" ?disabled=${this.saving} @click=${()=>this.reload()}>${We("changed_reload")}</button>
          </div>
        </div>
      </div>`:j`<div class="bar safe">
      <button type="button" class="btn primary" ?disabled=${this.saving||this.photoBusy||"ready"!==this.load} @click=${()=>this.save()}>${this.saving?We("saving"):We("save")}</button>
      <button type="button" class="btn secondary" ?disabled=${this.saving} @click=${()=>this.cancel()}>${We("cancel")}</button>
    </div>`}body(e){if("error"===this.load){const e="not_found"===this.failure?.code;return j`<div class="gone-page" role="alert">
        <p class="t2">${e?We("recipe_gone"):it(this.failure,"recipe_failed")}</p>
        ${e?j`<a class="btn primary" href=${jt({name:"rezepte"})}>${We("to_recipes")}</a>`:j`<button type="button" class="btn secondary" @click=${()=>this.start()}>${We("retry")}</button>`}
      </div>`}return"ready"!==this.load?j`<div class="skel wait-photo" aria-hidden="true"></div>
        <div class="wait" aria-busy="true">
          ${tn()}
          <div class="skel short" aria-hidden="true"></div>
          <div class="skel" aria-hidden="true"></div>
          <div class="skel" aria-hidden="true"></div>
        </div>`:j`<form class="form ${this.offer?"held":""}" novalidate aria-label=${We("form_label")} ?inert=${this.saving||!!this.offer} @submit=${e=>e.preventDefault()}>
      ${this.hero(e)}
      <div class="top">${this.top()}</div>
      ${this.ingredients()} ${this.steps()} ${this.tags()}
    </form>`}render(){const e=$i.layout;return j`<div class="edit ${e} ${this.keyboard?"typing":""}" style=${this.keyboard?`--kb: ${this.keyboard}px`:""}>
      <article class="sheet ${"error"===this.load?"plain":""}">
        <header class="head"><h1 class="t1" tabindex="-1">${null===this.recipe?We("new_title"):We("edit_title")}</h1></header>
        ${this.body(e)}
      </article>
      ${this.bar()}
      <span class="sr" role="alert">${this.said}</span>
    </div>`}};e([Se({attribute:!1})],qs.prototype,"recipe",void 0),e([ze()],qs.prototype,"load",void 0),e([ze()],qs.prototype,"failure",void 0),e([ze()],qs.prototype,"draft",void 0),e([ze()],qs.prototype,"faults",void 0),e([ze()],qs.prototype,"photo",void 0),e([ze()],qs.prototype,"photoBusy",void 0),e([ze()],qs.prototype,"saving",void 0),e([ze()],qs.prototype,"conflict",void 0),e([ze()],qs.prototype,"said",void 0),e([ze()],qs.prototype,"keyboard",void 0),e([ze()],qs.prototype,"offer",void 0),e([ze()],qs.prototype,"photoAgain",void 0),e([Ae("input[type=file]")],qs.prototype,"file",void 0),qs=e([Ve("efa-view-edit")],qs);const Ns={self:null,selfEmpty:!1,never:!1};let Ls=class extends ce{constructor(){super(),this.showSelf=Ns.self,this.selfEmpty=Ns.selfEmpty,this.showNever=Ns.never,this.stop=[],new xi(this,wi,$i,bn)}connectedCallback(){super.connectedCallback(),this.stop=[wi.watchShop(),bn.watch()]}disconnectedCallback(){super.disconnectedCallback();for(const e of this.stop)e();this.stop=[]}willUpdate(){bn.see(wi.shop)}static{this.styles=[Re,Ce,Me,o`
      
      .field-in {
        padding-top: 6px;
        padding-bottom: 22px;
      }
      .top .field-in {
        padding-top: 0;
      }
      .back {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        min-height: 44px;
        margin-left: -10px;
        padding: 0 12px 0 6px;
        border-radius: 10px;
        font-size: 16px;
        font-weight: 650;
        transition: background-color 0.15s;
      }
      @media (hover: hover) {
        .back:hover {
          background: var(--ef-linen-2);
        }
      }
      .word-row,
      .top .word-row {
        padding-top: 2px;
      }
      .sum {
        min-height: 24px;
        margin-top: 10px;
        font-size: 17px;
        line-height: 1.4;
        color: var(--ef-on-linen-2);
      }
      .sum b {
        font-weight: 700;
        color: var(--ef-on-linen);
        font-variant-numeric: tabular-nums;
      }

      
      .pc {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
      .tablet .pc {
        gap: 16px;
      }
      .desk .pc {
        grid-template-columns: minmax(0, 1fr) 340px;
        gap: 20px 28px;
        align-items: start;
      }
      .main {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
        container: picnic-list / inline-size;
      }
      .tablet .main {
        gap: 16px;
      }
      .desk .main {
        gap: 20px;
      }
      .main > .card:first-child {
        border-top: 0;
      }
      .sect {
        padding: 6px 16px 10px;
      }
      .tablet .sect,
      .desk .sect {
        padding: 8px 24px 14px;
      }
      
      .btn[aria-disabled="true"] {
        opacity: 0.4;
        cursor: default;
      }
      .ghead {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 44px;
      }
      
      .phone .ghead {
        min-height: 32px;
      }
      .ghead h2 {
        flex: 1;
        min-width: 0;
      }
      .ghead .n {
        font-size: 14px;
        font-weight: 600;
        color: var(--ef-ink-2);
        font-variant-numeric: tabular-nums;
      }
      .rows > li {
        border-top: 1px solid var(--ef-rule);
      }

      
      .prow {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        column-gap: 12px;
        align-items: center;
        padding: 0 0 4px;
      }
      
      .band > .prod {
        margin-block: -2px;
      }
      .prow > .pick {
        grid-column: 1;
        grid-row: 1;
      }
      .below,
      .pline.whole {
        display: contents;
      }
      .pline.whole > efa-stepper {
        grid-column: 2;
        grid-row: 1;
      }
      .below > :not(.pline.whole),
      .pline.whole > .band {
        grid-column: 1 / -1;
        margin-left: 42px;
      }
      
      .band {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .band > .prod {
        flex: 1 1 auto;
      }
      
      .pline.small {
        display: grid;
        justify-items: end;
      }
      .pline.small > .band {
        justify-self: stretch;
      }
      .pick {
        width: 100%;
        min-height: 48px;
        display: flex;
        align-items: center;
        gap: 14px;
        font-size: 17px;
        line-height: 1.3;
      }
      .pick[aria-disabled="true"] {
        cursor: default;
      }
      .pick[aria-disabled="true"] .box {
        opacity: 0.4;
      }
      .box.open {
        border-style: dashed;
        border-color: var(--ef-ink-2);
      }
      .txt {
        flex: 1;
        min-width: 0;
        display: grid;
        gap: 2px;
      }
      .what {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        column-gap: 10px;
      }
      .name {
        overflow-wrap: anywhere;
      }
      .qty {
        color: var(--ef-ink-2);
        font-size: 16px;
        font-variant-numeric: tabular-nums;
      }
      .sub {
        font-size: 14px;
        line-height: 1.3;
        color: var(--ef-ink-2);
        overflow-wrap: anywhere;
      }
      
      .prod {
        min-width: 0;
        min-height: 44px;
        display: flex;
        align-items: center;
        gap: 6px;
        margin: 0 -8px;
        padding: 2px 8px;
        border-radius: 10px;
        font-size: 15px;
        line-height: 1.35;
        transition: background-color 0.15s;
      }
      @media (hover: hover) {
        .prod:hover:not([disabled]) {
          background: var(--ef-card-2);
        }
        .prod:hover:not([disabled]) .pn {
          text-decoration: underline;
          text-decoration-thickness: 1.5px;
          text-underline-offset: 4px;
        }
      }
      .prod[disabled] {
        cursor: default;
      }
      .prod[disabled] > .ic {
        opacity: 0.4;
      }
      .prod .pt {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        column-gap: 8px;
      }
      
      .pn {
        flex: 1 1 0;
        min-width: min(100%, 7em);
        font-weight: 600;
      }
      .pm {
        flex: none;
        color: var(--ef-ink-2);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .prod > .ic {
        flex: none;
        width: 16px;
        height: 16px;
        color: var(--ef-ink-2);
      }
      .price {
        justify-self: end;
        font-size: 16px;
        line-height: 1.3;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        text-align: right;
      }
      
      .prow:not(.on) .price,
      .price.none,
      .pline.zero .pn {
        font-weight: 500;
        color: var(--ef-ink-2);
      }
      .rest .btn,
      .plain .btn {
        flex: none;
        margin-right: -12px;
      }
      .rest {
        display: flex;
        align-items: center;
        gap: 4px 12px;
        font-size: 15px;
        line-height: 1.4;
        color: var(--ef-ink-2);
      }
      .rest p {
        flex: 1;
        min-width: 0;
      }
      .below .error {
        margin-top: 0;
      }
      
      .prow.empty {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 4px 0;
      }
      .prow.empty .pick {
        flex: 1;
        min-width: 0;
      }
      .prow.empty .below {
        display: block;
        flex: none;
        margin-left: 0;
      }
      .fill .box {
        transition: background-color 0.15s, border-color 0.15s;
      }
      @media (hover: hover) {
        .fill:hover:not([disabled]) .box.open {
          background: var(--ef-ground-2);
          border-style: solid;
          border-color: var(--ef-ink);
        }
      }
      .fill[disabled] {
        cursor: default;
      }
      .fill[disabled] .box {
        opacity: 0.4;
      }
      .choose {
        justify-self: start;
        margin-right: -12px;
        padding: 0 12px;
        font-weight: 650;
        white-space: nowrap;
        text-decoration: underline;
        text-decoration-thickness: 1.5px;
        text-underline-offset: 4px;
      }
      .choose .ic {
        display: none;
      }
      @media (hover: hover) {
        .choose:hover:not([disabled]) {
          background: color-mix(in srgb, currentColor 10%, transparent);
        }
      }
      .skipped {
        font-size: 15px;
        line-height: 1.4;
        color: var(--ef-ink-2);
      }

      
      @container picnic-list (min-width: 560px) {
        .prow {
          grid-template-columns: minmax(170px, 0.62fr) minmax(0, 1.38fr);
          column-gap: 24px;
          align-items: start;
          padding: 6px 0 8px;
        }
        .below {
          grid-column: 2;
          grid-row: 1;
          display: grid;
          gap: 4px;
        }
        .pline.whole,
        .pline.small {
          display: grid;
          grid-template-columns: minmax(0, 1fr) auto 92px;
          grid-template-areas: "prod step price";
          justify-items: stretch;
          align-items: center;
          min-height: 48px;
          column-gap: 16px;
        }
        .pline > .band {
          display: contents;
        }
        .band > .prod {
          grid-area: prod;
        }
        .pline.whole > efa-stepper,
        .pline.small > efa-stepper {
          grid-area: step;
        }
        .band > .price {
          grid-area: price;
        }
        .below > :not(.pline.whole),
        .pline.whole > .band {
          grid-column: auto;
          margin-left: 0;
        }
        
        .prod .pt {
          flex-direction: column;
          align-items: stretch;
        }
        .pn {
          flex: none;
        }

        .prow.empty {
          display: grid;
          column-gap: 24px;
          padding: 8px 0 10px;
        }
        .prow.empty .below {
          padding-top: 2px;
        }
        .choose {
          margin: 0 0 0 -12px;
        }
        
        .choose.wanted {
          margin: 0;
          padding: 0 14px;
          border-color: var(--ef-ink);
          text-decoration: none;
        }
        .choose.wanted .ic {
          display: block;
        }
      }
      
      @container picnic-list (min-width: 780px) {
        .prow,
        .prow.empty {
          grid-template-columns: 216px minmax(0, 1fr);
          column-gap: 20px;
        }
      }

      
      .plain > li {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 56px;
        padding: 6px 0;
        font-size: 17px;
        line-height: 1.3;
      }
      .note {
        margin: 6px 0 4px;
        font-size: 15px;
        line-height: 1.4;
      }
      .fold {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 52px;
      }
      .fold .ic {
        transition: transform 0.16s;
      }
      .fold[aria-expanded="true"] .ic {
        transform: rotate(180deg);
      }
      .folded {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
      }
      .folded .sect {
        padding-top: 0;
      }
      .folded .rows > li:first-child {
        border-top: 0;
      }

      
      .said {
        display: grid;
        gap: 14px;
        justify-items: start;
        padding: 24px 16px 26px;
      }
      .tablet .said,
      .desk .said {
        padding: 36px 24px 38px;
      }
      .sect .said {
        padding: 14px 0 16px;
      }
      .tablet .sect .said,
      .desk .sect .said {
        padding: 18px 0 20px;
      }
      .said .t1 {
        display: flex;
        align-items: flex-start;
        gap: 12px;
      }
      .said .t1 .ic {
        width: 32px;
        height: 32px;
        margin-top: 1px;
        stroke-width: 2.5;
      }
      .desk .said .t1 .ic {
        width: 40px;
        height: 40px;
        margin-top: 3px;
      }
      .said p {
        max-width: 60ch;
        line-height: 1.45;
      }
      .said .hint {
        max-width: 52ch;
      }
      .said ul {
        display: grid;
        gap: 6px;
        max-width: 60ch;
        line-height: 1.45;
      }
      .said li b {
        font-weight: 650;
      }
      .stack {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        margin-top: 4px;
      }
      .stack > .quiet:first-child,
      .phone .stack > .quiet {
        margin-left: -12px;
      }
      
      .phone .stack {
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
      }
      .notice {
        padding: 14px 16px;
        font-size: 15px;
        line-height: 1.45;
      }
      .tablet .notice,
      .desk .notice {
        padding: 16px 24px;
      }
      .list {
        padding: 10px 16px 16px;
      }
      .tablet .list,
      .desk .list {
        padding: 8px 24px 24px;
      }
      .skel.line {
        height: 22px;
        margin: 17px 0;
      }
      .skel.line:nth-child(3n) {
        width: 64%;
      }
      .skel.line:nth-child(3n + 1) {
        width: 82%;
      }

      
      .go {
        position: sticky;
        top: calc(84px + var(--ef-safe-top));
        display: grid;
        gap: 16px;
        border-top: 0;
        padding: 20px 24px 24px;
      }
      .tot {
        display: grid;
        gap: 2px;
      }
      .tot div {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        min-height: 30px;
        font-size: 16px;
      }
      .tot dt {
        color: var(--ef-ink-2);
      }
      .tot dd {
        margin: 0;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        text-align: right;
      }
      .tot .total {
        margin-top: 4px;
        padding-top: 8px;
        border-top: 1px solid var(--ef-rule);
        font-size: 17px;
      }
      .tot .total dt {
        color: var(--ef-ink);
        font-weight: 600;
      }
      .go .hint {
        font-size: 15px;
        line-height: 1.45;
      }
      .progress {
        font-size: 15px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .bar {
        align-items: center;
        gap: 14px;
      }
      .bar .mini {
        flex: 0 1 auto;
        min-width: 0;
        display: grid;
        gap: 1px;
        font-size: 14px;
        line-height: 1.3;
        color: var(--ef-ink-2);
        font-variant-numeric: tabular-nums;
      }
      .bar .mini b {
        font-size: 17px;
        font-weight: 700;
        color: var(--ef-ink);
        white-space: nowrap;
      }
      .bar .btn {
        flex: 1 1 0;
        min-width: 0;
        max-width: 440px;
        margin-left: auto;
        padding: 0 14px;
      }
      .foot {
        margin-top: 4px;
        font-size: 15px;
        line-height: 1.45;
      }
    `]}field(e=Z,t=0){return j`<header class="field">
      <div class="field-in">
        <button class="back" @click=${()=>Bt.back({name:"einkauf"})}>${Te("back","s")} ${We("picnic_back")}</button>
        <div class="word-row">
          <h1 class="word">${We("picnic_word")}</h1>
          ${t?j`<p class="status">${Be("picnic_missing",t)}</p>`:Z}
        </div>
        ${e}
      </div>
    </header>`}sum(e){return e.entries?j`<p class="sum">
      <b>${Be("picnic_products",e.products)}</b> · ${je("picnic_about",{sum:j`<b>${mn(e.cents)}</b>`})}${e.unpriced?` (${Be("picnic_unpriced",e.unpriced)})`:""}
    </p>`:Z}line(e,t,i){const n=t?e.small:e.product,s=bn.amountOf(e),a=bn.smallOf(e),o=t?a:s,r=[t?We("picnic_small_tag"):"",vn(n,o)].filter(Boolean).join(" · ");return j`<div class="pline ${t?"small":"whole"} ${o<1?"zero":""}">
      <div class="band">
      <button
        class="prod"
        aria-label=${We(t?"picnic_small_change_for":"picnic_change_for",{name:e.name})}
        aria-haspopup="dialog"
        ?disabled=${i}
        @click=${()=>$i.openSheet({kind:"picnic-product",id:e.item_id,small:t})}
      >
        <span class="pt">
          <span class="pn"><efa-clamp .lines=${"phone"===$i.layout?1:2} .text=${n.name}></efa-clamp></span>
          ${r?j`<span class="pm">${r}</span>`:Z}
        </span>
        ${Te("right","s")}
      </button>
      <span class="price ${o>=1&&null===n.price?"none":""}">${((e,t)=>t<1?"":null===e.price?We("picnic_no_price"):mn(e.price*t))(n,o)}</span>
      </div>
      <efa-stepper
        .value=${o}
        .min=${(t?s:a)>=1?0:1}
        .max=${20}
        label=${We("picnic_qty",{name:n.name})}
        less=${We(t?"picnic_small_less":"picnic_less")}
        more=${We(t?"picnic_small_more":"picnic_more")}
        ?disabled=${i}
        @change=${i=>t?bn.setSmallAmount(e,i.detail):bn.setAmount(e,i.detail)}
      ></efa-stepper>
    </div>`}row(e,t,i,n=!0){const s=bn.picked(e),a=bn.sendable(e)&&!i,o=e.description?fn(e.description):"",r=o?`${e.name}, ${o}`:e.name,l=bn.failureOf(e.item_id),c=()=>$i.openSheet({kind:"picnic-product",id:e.item_id,small:!1}),d=j`<span class="txt">
      <span class="what"><span class="name">${e.name}</span>${o?j`<span class="qty">${o}</span>`:Z}</span>
      ${e.cart_hint?j`<span class="sub">${We("shop_cart_hint",{qty:e.cart_hint})}</span>`:Z}
    </span>`;return j`<li class="prow ${s?"on":""} ${e.product?"":"empty"}">
      ${e.product?j`<button class="pick ${s?"on":""}" role="checkbox" aria-checked=${s?"true":"false"} aria-label=${We("picnic_take",{name:r})} aria-disabled=${a?"false":"true"} @click=${()=>a&&bn.setPicked(e,!s)}>
            <span class="box">${s?Te("check","s"):Z}</span>${d}
          </button>`:j`<button class="pick fill" aria-label=${We("picnic_choose_for",{name:e.name})} aria-haspopup="dialog" ?disabled=${i||!t.picnic.search} @click=${c}>
            <span class="box open" aria-hidden="true"></span>${d}
          </button>`}
      <div class="below">
        ${e.product?this.line(e,!1,i):j`<button
              class="btn small choose ${n?"wanted":""}"
              aria-label=${We("picnic_choose_for",{name:e.name})}
              aria-haspopup="dialog"
              ?disabled=${i||!t.picnic.search}
              @click=${c}
            >
              ${Te("search","s")} ${We("picnic_choose")}
            </button>`}
        ${e.product&&e.small?this.line(e,!0,i):e.product&&e.rest?j`<div class="rest">
                <p>${We("picnic_rest",{rest:un(e.rest)})}</p>
                <button
                  class="btn quiet small"
                  aria-label=${We("picnic_rest_choose_for",{name:e.name})}
                  aria-haspopup="dialog"
                  ?disabled=${i||!t.picnic.search}
                  @click=${()=>$i.openSheet({kind:"picnic-product",id:e.item_id,small:!0})}
                >
                  ${We("picnic_rest_choose")}
                </button>
              </div>`:Z}
        ${l?"picnic_not_tried"===l.code?j`<p class="skipped">${it(l)}</p>`:j`<p class="error" role="alert">${Te("x","s")}<span>${We("picnic_row_failed",{message:it(l,"picnic_code_error")})}</span></p>`:Z}
      </div>
    </li>`}result(e,t){const i=e=>j`<a class="btn ${e}" href=${jt({name:"einkauf"})}>${We("picnic_to_list")}</a>`,n=e.sent.length?j`<button class="btn quiet" aria-disabled=${bn.undoing?"true":"false"} @click=${()=>bn.undoAll()}>${bn.undoing?We("picnic_undoing"):We("picnic_undo_all")}</button>`:Z;if(e.undo){const s=e.undo;return j`<section class="card said" role="alert" aria-label=${We("picnic_result_label")}>
        <h2 class="t2">${s.back?Be("picnic_undo_part",s.back,{total:s.total}):We("picnic_undo_none")}</h2>
        <ul>
          ${s.kept.map(e=>j`<li><b>${e.name}:</b> ${e.text}</li>`)}
          ${s.untried?j`<li>${Be("picnic_undo_untried",s.untried)}</li>`:Z}
        </ul>
        <div class="stack">${i(t?"primary":"secondary")} ${n}</div>
      </section>`}return"done"===e.kind?j`<section class="card said" role="status" aria-label=${We("picnic_result_label")}>
        <h2 class="t1">${Te("check")}<span>${Be("picnic_done",e.products)}</span></h2>
        <p class="hint">${We("picnic_done_hint")}</p>
        <div class="stack">${i(t?"primary":"secondary")} ${n}</div>
      </section>`:"unclear"===e.kind?j`<section class="card said" role="alert" aria-label=${We("picnic_result_label")}>
        <h2 class="t2">${We("picnic_unclear_title")}</h2>
        ${e.why?j`<p>${e.why}</p>`:Z}
        <p class="hint">${We("picnic_unclear_hint")}</p>
        <div class="stack">${i(t?"primary":"secondary")}</div>
      </section>`:"failed"===e.kind?j`<section class="card said" role="alert" aria-label=${We("picnic_result_label")}>
        <h2 class="t2">${We("picnic_failed_title")}</h2>
        <p>${e.why}</p>
        ${e.stopped?j`<p>${We("picnic_stopped")}</p>`:Z}
      </section>`:j`<section class="card said" role="alert" aria-label=${We("picnic_result_label")}>
      <h2 class="t2">${We(e.other||e.smallFailed||e.why?"picnic_partial_lead":"picnic_partial_lead_maybe")}</h2>
      <ul>
        ${e.whole>0?j`<li>${Be("picnic_partial_head",e.whole,{total:e.total})}</li>`:Z}
        ${e.maybe?j`<li>${Be("picnic_maybe",e.maybe)}</li>`:Z}
        ${e.other?j`<li>${Be("picnic_partial_rest",e.other)}</li>`:Z}
        ${e.smallFailed?j`<li>${Be("picnic_small_missing",e.smallFailed)}</li>`:Z}
        ${e.why?j`<li>${e.why}</li>`:Z}
        ${e.stopped?j`<li>${We("picnic_stopped")}</li>`:Z}
      </ul>
      <div class="stack">${n}</div>
    </section>`}skeleton(){return j`<div class="card list" aria-busy="true">
      ${tn()}
      <div aria-hidden="true">${Array.from({length:6},()=>j`<div class="skel line"></div>`)}</div>
    </div>`}action(e,t,i){const n=bn.sending,s=We(n?"picnic_sending":i?"picnic_send":"picnic_send_short"),a=j`<button
      class="btn primary ${i?"block":""}"
      aria-label=${We(n?"picnic_sending":"picnic_send")}
      aria-haspopup="dialog"
      aria-busy=${n?"true":"false"}
      aria-disabled=${n?"true":"false"}
      ?disabled=${!n&&(t||!e.entries)}
      @click=${()=>!n&&$i.openSheet({kind:"picnic-send"})}
    >
      ${s}
    </button>`,o=!!n&&n.total>60,r=n&&o?j`<p class="progress" role="status">${We("picnic_sending_progress",{done:n.done,total:n.total})}</p>`:Z;return i?j`<aside class="card go" aria-label=${We("picnic_cart_label")}>
        ${e.entries?j`<dl class="tot">
              <div><dt>${We("picnic_confirm_products")}</dt><dd>${e.products}</dd></div>
              ${e.unpriced?j`<div><dt>${We("picnic_confirm_unpriced")}</dt><dd>${e.unpriced}</dd></div>`:Z}
              <div class="total"><dt>${We("picnic_confirm_sum")}</dt><dd>${We("picnic_about",{sum:mn(e.cents)})}</dd></div>
            </dl>`:j`<p class="t3">${We("picnic_none_chosen")}</p>
              <p class="hint">${We("picnic_none_hint")}</p>`}
        ${a} ${r}
        <p class="hint">${We("picnic_never_order")}</p>
      </aside>`:j`<div class="bar ${$i.navTop?"safe":""}">
      <p class="mini">${e.entries?j`<b>${We("picnic_about",{sum:mn(e.cents)})}</b><span role=${o?"status":Z}>${n&&o?We("picnic_sending_progress",{done:n.done,total:n.total}):Be("picnic_products",e.products)}</span>`:j`<span>${We("picnic_none_chosen")}</span>`}</p>
      ${a}
    </div>`}render(){const e=`page ${$i.layout} ${$i.navTop?"top":""}`,t=wi.shopState,i="ready"===t?wi.shop:null;if(!i)return j`<div class=${e}>
        ${this.field()}
        <div class="body">
          <div class="pc"><div class="main">${"error"===t?en(En(wi.shopFailure).failure,En(wi.shopFailure).place,()=>wi.retryShop()):this.skeleton()}</div></div>
        </div>
      </div>`;if("not_set_up"===i.picnic.reason_code)return j`<div class=${e}>
        ${this.field()}
        <div class="body">
          <div class="pc">
            <div class="main">
              <div class="card said">
                <h2 class="t2">${We("picnic_not_set_up_title")}</h2>
                <p class="hint">${We("picnic_not_set_up_hint")}</p>
                <div class="stack"><a class="btn secondary" href=${jt({name:"einkauf"})}>${We("picnic_to_list")}</a></div>
              </div>
            </div>
          </div>
        </div>
      </div>`;const n=i.picnic.available,s=!n||!!bn.sending||bn.undoing,a=i.items.filter(e=>!ai(e)),o=a.filter(e=>e.sent_uncertain),r=a.filter(e=>e.skip&&!e.sent_uncertain),l=a.filter(e=>!e.skip&&!e.sent_uncertain),c=l.filter(e=>"picnic"===e.buyer),d=l.filter(e=>"picnic"!==e.buyer),h=bn.totals(l),p=bn.result,u="desk"===$i.layout,f="done"===p?.kind&&!h.entries&&!bn.sending,g=(l.some(e=>bn.sendable(e))||!!bn.sending)&&!f,m=0===c.length,_=(null!==this.showSelf&&this.selfEmpty===m?this.showSelf:null)??(m&&!p),b=n?c.filter(e=>!e.product).length:0;return j`<div class=${e} style=${g&&!u?"--ef-bar-h: 81px":""}>
      ${this.field(n?this.sum(h):Z,b)}
      <div class="body">
        <div class="pc">
          <div class="main">
            ${p?this.result(p,!g):Z}
            ${n?i.picnic.search?Z:j`<p class="card notice" role="status">${We("picnic_no_search")}</p>`:j`<div class="card said" role="status">
                  <h2 class="t2">${We("picnic_off_title")}</h2>
                  <p>${Qe(i.picnic.reason_code)}</p>
                  <p class="hint">${We("picnic_off_hint")}</p>
                </div>`}
            ${c.length||"done"!==p?.kind?j`<section class="card sect" aria-label=${We("picnic_for")}>
                  ${c.length?j`<header class="ghead"><h2 class="label">${We("picnic_for")}</h2><span class="n">${c.length}</span></header>
                        <ul class="rows">${c.map(e=>this.row(e,i,s))}</ul>`:j`<div class="said">
                        <h2 class="t2">${We("picnic_empty_title")}</h2>
                        <p class="hint">${We("picnic_empty_hint")}</p>
                        <div class="stack"><a class="btn secondary" href=${jt({name:"einkauf"})}>${We("picnic_to_list")}</a></div>
                      </div>`}
                </section>`:Z}
            ${o.length?j`<section class="card sect" aria-label=${We("picnic_maybe_head")}>
                  <header class="ghead"><h2 class="label">${We("picnic_maybe_head")}</h2><span class="n">${o.length}</span></header>
                  <ul class="rows plain">
                    ${o.map(e=>j`<li>
                        <span class="txt"><span class="what"><span class="name">${e.name}</span>${e.description?j`<span class="qty">${fn(e.description)}</span>`:Z}</span>${e.product?j`<span class="sub">${e.product.name}</span>`:Z}</span>
                        <button class="btn quiet small" aria-label=${We("shop_not_in_cart_for",{name:e.name})} ?disabled=${wi.shopPending(e.item_id)||!!bn.sending} @click=${()=>Ln(e)}>${We("shop_not_in_cart")}</button>
                      </li>`)}
                  </ul>
                  <p class="note hint">${We("shop_maybe")}</p>
                </section>`:Z}
            ${d.length?j`<div class="folded">
                  <button class="fold t3" aria-expanded=${_?"true":"false"} aria-controls="picnic-self" @click=${()=>{this.showSelf=Ns.self=!_,this.selfEmpty=Ns.selfEmpty=m}}>${We("picnic_self_fold",{n:d.length})} ${Te("down","s")}</button>
                  ${_?j`<section class="card sect" id="picnic-self" aria-label=${We("picnic_self_fold",{n:d.length})}>
                        <ul class="rows">${d.map(e=>this.row(e,i,s,!1))}</ul>
                      </section>`:Z}
                </div>`:Z}
            ${r.length?j`<div class="folded">
                  <button class="fold t3" aria-expanded=${this.showNever?"true":"false"} aria-controls="picnic-never" @click=${()=>{this.showNever=Ns.never=!this.showNever}}>${We("picnic_never_fold",{n:r.length})} ${Te("down","s")}</button>
                  ${this.showNever?j`<section class="card sect" id="picnic-never" aria-label=${We("picnic_never_fold",{n:r.length})}>
                        <ul class="rows plain">
                          ${r.map(e=>j`<li>
                              <span class="txt"><span class="what"><span class="name">${e.name}</span>${e.description?j`<span class="qty">${fn(e.description)}</span>`:Z}</span></span>
                              <button class="btn quiet small" aria-label=${We("picnic_take_back_for",{name:e.name})} ?disabled=${!!bn.sending} @click=${()=>bn.skip(e,!1)}>${We("picnic_take_back")}</button>
                            </li>`)}
                        </ul>
                      </section>`:Z}
                </div>`:Z}
            ${g&&!u?j`<p class="hint foot">${We("picnic_never_order")}</p>`:Z}
          </div>
          ${g&&u?this.action(h,s,!0):Z}
        </div>
      </div>
      ${g&&!u?this.action(h,s,!1):Z}
    </div>`}};e([ze()],Ls.prototype,"showSelf",void 0),e([ze()],Ls.prototype,"selfEmpty",void 0),e([ze()],Ls.prototype,"showNever",void 0),Ls=e([Ve("efa-picnic")],Ls);let Us=class extends ce{constructor(){super(),this.listing=!1,this.asking=!1,this.mending=!1,this.touched=!1,this.synced=!1,new xi(this,wi,$i)}static{this.styles=[Re,Ce,Me,o`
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
      
      .hero.nophoto .over button {
        border: 2px solid var(--ef-ink);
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
    `]}connectedCallback(){super.connectedCallback(),this.open(null!==Bt.restore)}willUpdate(e){const t=e.get("ref");t&&(Ft(wi.resolve(t),wi.resolve(this.ref))?wi.wantRecipe(this.ref,null,!0):this.open(!1))}open(e){this.touched=!1,this.asking=!1,this.synced=e||"ready"===wi.planState,wi.wantRecipe(this.ref,e?null:wi.plannedServings(this.ref),e)}updated(){if(!this.synced&&"ready"===wi.planState){this.synced=!0;const e=wi.plannedServings(this.ref);this.touched||null===e||wi.wantRecipe(this.ref,e)}const e=wi.resolve(this.ref);Ft(e,this.ref)||($i.moveChecked(Dt(this.ref),Dt(e)),Bt.replace({name:"rezept",ref:e}))}entryForList(e,t){if("own"!==e.kind)return null;for(const i of wi.plannedOn(e.id)){const n=wi.entry({id:e.id,date:i});if(n&&!n.onList&&(null===n.servings||n.servings===t))return{id:e.id,date:i}}return null}async putOnList(e,t,i){if(this.listing)return;this.listing=!0;const n=this.entryForList(t,i);try{n?await Ci([n]):await Ni(t,e.scalable?i:null)}finally{this.listing=!1}}async mend(e,t){this.mending||(this.mending=!0,await(t?async function(e){const t=await wi.forgetMissing(e);t.ok?$i.say(We("missing_forgotten")):$i.fail(Pi("missing_forget_failed",t.failure))}(e):async function(e){const t=await wi.restoreMissing(e);t.ok?t.value.left>0?$i.fail(We("missing_restored_part")):$i.say(We("missing_restored")):$i.fail(Pi("missing_restore_failed",t.failure))}(e)),this.mending=!1,this.asking=!1)}back(){return j`<button aria-label=${We("back")} @click=${()=>Bt.back({name:"start"})}>${Te("back")}</button>`}placeholder(e,t){if("error"===e.state){const i="not_found"===e.failure?.code;return j`<div class="recipe ${t}">
        <article class="sheet">
          <div class="hero bare"><div class="over">${this.back()}</div></div>
          <div class="gone" role="alert">
            <h1 class="t2">${i?We("recipe_gone"):it(e.failure,"recipe_failed")}</h1>
            ${i?j`<a class="btn primary" href=${jt({name:"start"})}>${We("to_start")}</a>`:j`<button class="btn secondary" @click=${()=>wi.wantRecipe(this.ref,wi.plannedServings(this.ref))}>${We("retry")}</button>`}
          </div>
        </article>
      </div>`}return j`<div class="recipe ${t}" aria-busy="true">
      ${tn()}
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
    </div>`}missing(e,t){return j`<div class="notice" role="status">
      <p>${this.asking?We("missing_ask"):Be("missing",e.missing.length)}</p>
      <div>
        ${this.asking?j`<button class="btn secondary small" @click=${()=>this.asking=!1}>${We("cancel")}</button>
              <button class="btn quiet small danger" ?disabled=${this.mending} @click=${()=>this.mend(t,!0)}>${We("missing_yes")}</button>`:j`<button class="btn secondary small" ?disabled=${this.mending} @click=${()=>this.mend(t,!1)}>${We("missing_restore")}</button>
              <button class="btn quiet small" ?disabled=${this.mending} @click=${()=>this.asking=!0}>${We("missing_forget")}</button>`}
      </div>
    </div>`}render(){const e=$i.layout,t=wi.recipe(this.ref),i=t.recipe;if(!i)return this.placeholder(t,e);const n=wi.resolve(this.ref),s=wi.isSaved(n),{title:a,sub:o}=Pt(i.title),r=wi.today,l=t.servings,c="own"===n.kind?wi.plannedOn(n.id):[],d=c.includes(r),h={ref:n,title:i.title,photo:i.photo,servings:i.scalable?l:vt(i.base,wi.defaultServings)},p=()=>$i.openSheet({kind:"plan",dish:h}),u=jt({name:"kochen",ref:n}),f=d?j`<a class="btn primary" href=${u}>${We("cook_now")}</a>
          <button class="btn secondary" @click=${p}>${We("plan")}</button>`:j`<button class="btn primary" @click=${p}>${We("plan")}</button>
          <a class="btn secondary" href=${u}>${We("cook")}</a>`,g=c.length?c[0]===r||c[0]===ot(r,1)?gt(c[0],r):ft(c[0]):"",m=g?j`<p class="ptab ${d?"now":""}">${We("planned_for",{day:g})}</p>`:Z,_=[_t(i.minutes),i.ingredients.length?Be("count_ingredients",i.ingredients.length):"",i.steps.length?Be("count_steps",i.steps.length):""].filter(Boolean),b=Rt(i.url),v=b?je("from_site",{site:j`<a href=${i.url} target="_blank" rel="noopener noreferrer" aria-label=${We("to_source",{site:b})} title=${We("to_source",{site:b})}>${b} ${Te("external","s")}</a>`}):"own"===n.kind?We("from_cookbook"):wi.sourceName(i.sourceId),k="own"===n.kind?c.find(e=>wi.entry({id:n.id,date:e})?.onList):void 0,y=i.photo||"desk"===e?"tablet"===e?"16 / 9":"4 / 3":"16 / 6";return j`<div class="recipe ${e} ${g?"tabbed":""}">
      <article class="sheet ${d?"now":""}">
        ${"phone"===e?Z:m}
        <div class="hero ${i.photo?"":"nophoto"}">
          <efa-photo .photo=${i.photo} ratio=${y} sizes=${"desk"===e?"50vw":"100vw"} eager label=${i.title}></efa-photo>
          <div class="over">
            ${this.back()}
            <span class="grow"></span>
            <button aria-pressed=${s?"true":"false"} aria-label=${We(s?"heart_off":"heart_on")} @click=${()=>Mi(n,i.title)}>${Te("heart",s?"fill":"")}</button>
            ${"own"===n.kind?j`<button aria-label=${We("recipe_more")} @click=${()=>$i.openSheet({kind:"recipe",id:n.id,title:i.title})}>${Te("more")}</button>`:Z}
          </div>
          ${"phone"===e?m:Z}
        </div>
        <div class="cols">
          <header class="head">
            <h1 class="title">${a}</h1>
            ${o?j`<p class="sub">${o}</p>`:Z}
            ${_.length?j`<p class="facts">${_.map(e=>j`<span>${e}</span>`)}</p>`:Z}
            ${i.tags.length?j`<p class="label">${i.tags.slice(0,3).join(" · ")}</p>`:Z}
            ${v?j`<p class="src">${v}</p>`:Z}
            ${"desk"===e?j`<div class="inline">${f}</div>`:Z}
          </header>
          <section class="ing">
            <header class="sec-row">
              <h2 class="t2">${We("ingredients")}</h2>
              ${i.scalable&&null!==l?j`<efa-stepper
                    .value=${l}
                    .min=${1}
                    .max=${99}
                    unit=${We("servings_unit")}
                    @change=${e=>{this.touched=!0,wi.setRecipeServings(n,e.detail,e=>$i.fail(Pi("servings_failed",e)))}}
                  ></efa-stepper>`:null!==l?j`<span class="meta">${Be("for_servings",l)}</span>`:Z}
            </header>
            ${i.scalable&&null!==i.base&&null!==l&&i.base!==l?j`<p class="meta written">${Be("in_recipe",i.base)}</p>`:Z}
            ${i.missing.length&&null!==i.id?this.missing(i,i.id):Z}
            <efa-ingredients .lines=${i.ingredients} of=${Dt(n)} ?busy=${t.busy}></efa-ingredients>
            <button class="btn secondary block to-list" ?disabled=${this.listing||t.busy} @click=${()=>this.putOnList(i,n,l)}>${this.listing?We("listing"):We("to_list")}</button>
            ${k?j`<p class="meta listed">${Te("check","s")}<span>${We("on_list_for",{day:Ei(k)})}</span></p>`:Z}
          </section>
          ${i.steps.length?j`<section class="steps">
                <h2 class="t2">${We("method")}</h2>
                <ol>
                  ${i.steps.map((e,t)=>j`<li><span class="n" aria-hidden="true">${t+1}</span><p>${e}</p></li>`)}
                </ol>
              </section>`:Z}
        </div>
      </article>
      ${"desk"===e?Z:j`<div class="bar safe">${f}</div>`}
    </div>`}};e([Se({attribute:!1})],Us.prototype,"ref",void 0),e([ze()],Us.prototype,"listing",void 0),e([ze()],Us.prototype,"asking",void 0),e([ze()],Us.prototype,"mending",void 0),Us=e([Ve("efa-view-recipe")],Us);let Is=class extends ce{constructor(){super(),this.ratio="4 / 3",this.sizes="50vw",this.sub=!1,this.kept=!1,this.where="",new xi(this,wi)}static{this.styles=[Re,Ce,Me,o`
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
        align-items: baseline;
        gap: 0 8px;
        margin-top: auto;
        padding-top: 8px;
        font-size: 14px;
        line-height: 1.35;
        color: var(--ef-ink-2);
      }
      .line b {
        flex: none;
        white-space: nowrap;
        font-weight: 600;
        color: var(--ef-ink);
      }
      .line .where {
        flex: 1;
        min-width: 0;
      }
    `]}render(){const e=this.dish,t=wi.resolve(e.ref),i=wi.isSaved(t),{title:n,sub:s}=Pt(e.title),a=jt({name:"rezept",ref:t}),o=this.where||(i?We("cookbook"):wi.sourceName(e.sourceId)||Rt(e.url)),r=_t(e.minutes);return j`<article class="card">
      <div class="media">
        <a href=${a} tabindex="-1" aria-hidden="true"><efa-photo .photo=${e.photo} ratio=${this.ratio} sizes=${this.sizes} label=${e.title}></efa-photo></a>
        ${this.kept?Z:j`<button class="on-photo heart" aria-pressed=${i?"true":"false"} aria-label=${We(i?"heart_off_named":"heart_on_named",{title:n})} @click=${()=>Mi(t,e.title)}>
              ${Te("heart",i?"fill":"")}
            </button>`}
        <button class="on-photo add" aria-label=${We("plan_named",{title:n})} @click=${()=>$i.openSheet({kind:"plan",dish:{ref:t,title:e.title,photo:e.photo,servings:e.servings}})}>${Te("plus")}</button>
      </div>
      <a class="text" href=${a}>
        <h3 class="t3"><efa-clamp .lines=${2} .text=${n}></efa-clamp></h3>
        ${this.sub&&s?j`<p class="subline"><efa-clamp .lines=${1} .text=${s}></efa-clamp></p>`:Z}
        <p class="line">${r?j`<b>${r}</b>`:Z}<efa-clamp class="where" drop .lines=${1} .text=${o}></efa-clamp></p>
      </a>
    </article>`}};e([Se({attribute:!1})],Is.prototype,"dish",void 0),e([Se()],Is.prototype,"ratio",void 0),e([Se()],Is.prototype,"sizes",void 0),e([Se({type:Boolean})],Is.prototype,"sub",void 0),e([Se({type:Boolean})],Is.prototype,"kept",void 0),e([Se()],Is.prototype,"where",void 0),Is=e([Ve("efa-recipe-card")],Is);const Os=()=>{const e=wi.ideasState,t="desk"===$i.layout?4:6,i=wi.ideas.slice(0,t);let n;return n="ready"===e&&i.length?j`${wi.ideasFromSites?Z:j`<p class="hint sites">${We("ideas_sites_down")}</p>`}
      <div class="row ${wi.ideasBusy?"busy":""}" aria-busy=${wi.ideasBusy?"true":"false"}>
        ${i.map(e=>j`<efa-recipe-card .dish=${e} ratio="4 / 3" sizes=${"(min-width: 1100px) 25vw, (min-width: 700px) 34vw, 72vw"} sub></efa-recipe-card>`)}
      </div>`:"ready"===e?j`<p class="hint">${We("ideas_empty")}</p>`:"error"===e?j`<div class="quiet" role="alert">
      <p class="hint">${We("ideas_failed")}</p>
      <button class="btn secondary small" @click=${()=>wi.needIdeas()}>${We("retry")}</button>
    </div>`:j`${tn()}
      <div class="row" aria-hidden="true">${Array.from({length:t},()=>j`<div class="skel"></div>`)}</div>`,j`<section>
    <header class="sec-head">
      <h2 class="t2">${We("ideas_title")}</h2>
      ${"ready"===e?j`<button class="icon-btn" aria-label=${We("ideas_more")} ?disabled=${wi.ideasBusy} @click=${()=>wi.otherIdeas()}>${Te("refresh")}</button>`:Z}
    </header>
    ${n}
  </section>`},Ws=o`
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
`,Bs="\0hidden",js={q:"",tab:"entdecken",tag:"",shelf:""};let Hs=null;const Ks=e=>({ref:Ct(e.id),title:e.name,photo:e.photo,minutes:e.minutes,sourceId:"",url:e.source??"",servings:vt(e.yields,wi.defaultServings)}),Zs=(e,t)=>e.name.localeCompare(t.name);let Vs=class extends ce{constructor(){super(),this.q=js.q,this.tab=js.tab,this.tag=js.tag,this.shelf=js.shelf,this.web=null,this.webFailure=null,this.seq=0,this.timer=0,this.offRoute=null,new xi(this,wi,$i)}connectedCallback(){super.connectedCallback();const e=Bt.take(),t=this.q.trim();e?this.choose(e):t.length>=3&&Hs?.q===t?this.web=Hs.res:t&&this.search(0),this.offRoute=Bt.subscribe(()=>{const e=Bt.take();e&&this.choose(e)})}disconnectedCallback(){super.disconnectedCallback(),this.offRoute?.(),this.offRoute=null,window.clearTimeout(this.timer),this.seq+=1}updated(){Object.assign(js,{q:this.q,tab:this.tab,tag:this.tag,shelf:this.shelf});for(const e of this.renderRoot.querySelectorAll("efa-tabs")){const t="tabpanel"===e.nextElementSibling?.getAttribute("role")?e.nextElementSibling:this.renderRoot.querySelector(".panel");e.panel!==t&&(e.panel=t)}}static{this.styles=[Re,Ce,Me,Ws,o`
      .field .input {
        border-color: transparent;
      }
      .search {
        margin-top: 14px;
      }
      .tablet .word-row,
      .desk .word-row {
        gap: 32px;
      }
      .tablet .search,
      .desk .search {
        flex: 0 1 520px;
        margin: 0 0 12px;
      }
      .desk .search {
        margin-bottom: 18px;
      }
      .field efa-tabs {
        display: block;
        margin-top: 18px;
      }
      .tablet .field efa-tabs {
        margin-top: 30px;
      }
      .desk .field efa-tabs {
        margin-top: 22px;
      }
      .add {
        cursor: pointer;
      }
      @media (hover: hover) {
        .add:hover {
          background: var(--ef-linen-2);
        }
        .cat:hover {
          background: var(--ef-card-2);
        }
      }
      .tablet .add,
      .desk .add {
        flex: none;
        margin-left: auto;
        padding: 0 18px;
      }

      .panel > section:first-child > .sec-head,
      .panel > .hint,
      .panel > .gap,
      .panel > .backrow,
      .panel > .msg,
      .panel > .said {
        margin-top: 20px;
      }
      .desk .panel > section:first-child > .sec-head,
      .desk .panel > .hint,
      .desk .panel > .gap,
      .desk .panel > .backrow {
        margin-top: 28px;
      }
      
      .gap {
        display: grid;
        gap: 12px;
        justify-items: start;
        padding: 16px 16px 18px;
      }
      .tablet .gap,
      .desk .gap {
        padding: 22px 24px 24px;
      }
      .gap .btn {
        margin-left: -2px;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .tablet .grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
      }
      .desk .grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 20px;
      }
      .desk .cats {
        grid-template-columns: repeat(6, minmax(0, 1fr));
      }
      .cat {
        display: flex;
        flex-direction: column;
        min-width: 0;
        text-align: left;
        transition: background-color 0.15s;
      }
      .cat efa-photo {
        width: 100%;
      }
      .ct {
        display: grid;
        gap: 2px;
        padding: 10px 14px 14px;
      }
      .ct .t3 {
        overflow-wrap: anywhere;
        hyphens: auto;
      }
      
      .shelf-tabs {
        display: block;
        margin-top: 10px;
      }
      .desk .shelf-tabs {
        margin-top: 16px;
      }
      .shelf {
        border-top: var(--ef-edge, 4px) solid var(--ef-red);
        padding-top: 12px;
      }
      .desk .shelf {
        padding-top: 20px;
      }
      .shelf > .hint {
        margin: 4px 0 14px;
      }
      .shelf > .gap {
        margin-top: 4px;
      }
      
      .ghost {
        display: grid;
        gap: 10px;
        padding-bottom: 16px;
      }
      .ghost .skel {
        height: 14px;
        margin: 0 14px;
      }
      .ghost .skel.photo {
        height: auto;
        margin: 0;
        aspect-ratio: 4 / 3;
      }
      .ghost .skel.short {
        width: 40%;
      }
      .backrow {
        display: flex;
        align-items: center;
        min-height: 44px;
        margin-left: -12px;
      }
      .backrow + .sec-head {
        margin-top: 4px;
      }
      
      h2[tabindex="-1"]:focus-visible {
        outline: none;
      }
      .sec-head .meta {
        flex: none;
      }
      .said {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px 18px;
      }
      .sites {
        margin-top: 14px;
      }
    `]}onInput(e){this.q=e.target.value,this.tag="",this.search(700)}search(e){this.web=null,this.webFailure=null,window.clearTimeout(this.timer);const t=++this.seq,i=this.q.trim();i.length<3||!wi.canSearch||(this.timer=window.setTimeout(async()=>{try{const e=await wi.api.search(i);if(t!==this.seq)return;wi.noteHits(e.hits??[]),Hs={q:i,res:e},this.web=e}catch(e){t===this.seq&&(this.webFailure=tt(e))}},e))}clear(){this.q="",this.search(0),this.updateComplete.then(()=>this.renderRoot.querySelector("#recipe-search")?.focus())}grid(e,t={}){return j`<div class="grid">
      ${e.map((e,i)=>j`<efa-recipe-card .dish=${e} ratio="4 / 3" sizes=${"(min-width: 1100px) 24vw, (min-width: 700px) 31vw, 46vw"} ?kept=${!!t.kept} where=${t.where?.(i)??""}></efa-recipe-card>`)}
    </div>`}gap(e,t=!0){return j`<div class="slot gap">
      <p class="hint">${e}</p>
      ${t?j`<button class="btn secondary small" @click=${()=>$i.openSheet({kind:"link"})}>${Te("plus","s")} ${We("recipe_add")}</button>`:Z}
    </div>`}ghosts(e,t=!1){return j`${tn()}
      <div class="grid ${t?"cats":""}" aria-hidden="true">
        ${Array.from({length:e},()=>j`<div class="card ghost"><div class="skel photo"></div><div class="skel"></div><div class="skel short"></div></div>`)}
      </div>`}cookbookState(e,t=!1){const i=wi.cookbookState;return"error"===i?en(wi.cookbookFailure,"pick_cookbook_failed",()=>wi.wantCookbook()):"ready"!==i||t&&!wi.tagsSettled?j`<div aria-busy="true">${this.ghosts(e,t)}</div>`:null}results(e){const t=wi.find(e),i=new Set(wi.saved.map(e=>e.source).filter(Boolean));let n,s=!1;if(wi.canSearch)if(e.length<3)n=j`<p class="hint">${We("web_short")}</p>`;else if(this.webFailure)n=j`<div class="said" role="alert">
        <p class="hint">${We("pick_web_failed")}</p>
        <button class="btn secondary small" @click=${()=>this.search(0)}>${We("retry")}</button>
      </div>`;else if(this.web){const e=(this.web.hits??[]).filter(e=>!i.has(e.url)),t=qi(this.web.errors??[],e=>wi.sourceName(e));s=!e.length&&!t,n=j`${e.length?this.grid(e.map(_i)):t?Z:this.gap(We("pick_web_none"))}
        ${t?j`<p class="meta sites" role="status">${t}</p>`:Z}`}else n=j`<div aria-busy="true" aria-label=${We("searching")}>${this.ghosts(2)}</div>`;else n=j`<p class="hint">${We("pick_no_sites")}</p>`;const a=this.cookbookState(2);return j`
      <section>
        <header class="sec-head"><h2 class="t2">${We("pick_in_cookbook")}</h2></header>
        ${a??(t.length?this.grid(t.map(Ks)):this.gap(We("pick_none"),!s))}
      </section>
      <section>
        <header class="sec-head"><h2 class="t2">${We("pick_web")}</h2></header>
        ${n}
      </section>
    `}discover(){const e=wi.shelves(),t=e.map(e=>({tag:e.tag,list:wi.saved.filter(t=>t.tags.includes(e.tag))})),i=new Set(wi.ideas.slice(0,"desk"===$i.layout?4:6).flatMap(e=>e.photo?[e.photo.small]:[])),n=function(e,t){const i=e=>e.photo?.small??"",n=e.map(e=>e.list.filter(e=>e.photo&&!t.has(i(e)))),s=new Map,a=(e,t)=>{for(const o of n[e]){const n=i(o);if(t.has(n))continue;t.add(n);const r=s.get(n);if(!r||a(r.cat,t))return s.set(n,{cat:e,recipe:o}),!0}return!1};e.forEach((e,t)=>a(t,new Set));const o=new Map(e.map(e=>[e.tag,null]));for(const{cat:t,recipe:i}of s.values())o.set(e[t].tag,i.photo);return e.forEach((e,t)=>{if(o.get(e.tag))return;const i=n[t][0]??e.list.find(e=>e.photo);i?.photo&&o.set(e.tag,i.photo)}),o}(t,i),s=this.cookbookState("desk"===$i.layout?6:4,!0)??(e.length?j`<div class="grid cats">${e.map(e=>this.tile(e,n.get(e.tag)??null))}</div>`:wi.saved.length?j`<p class="hint">${We("cravings_empty")}</p>`:this.gap(We("cookbook_empty")));return j`
      ${Os()}
      <section>
        <header class="sec-head"><h2 class="t2">${We("cravings")}</h2></header>
        ${s}
      </section>
    `}tile(e,t){return j`<button class="card cat" @click=${()=>this.openTag(e.tag)}>
      <efa-photo .photo=${t} ratio="4 / 3" sizes="(min-width: 1100px) 16vw, (min-width: 700px) 31vw, 46vw" label=${e.tag}></efa-photo>
      <span class="ct"><b class="t3">${e.tag}</b> <span class="meta">${Be("count_recipes",e.count)}</span></span>
    </button>`}openTag(e){this.tag=e,this.updateComplete.then(()=>{const e=this.renderRoot.querySelector(".backrow + .sec-head h2");e&&(e.tabIndex=-1,e.focus({preventScroll:!0}))})}category(){const e=wi.saved.filter(e=>e.tags.includes(this.tag)).sort(Zs);return j`
      <div class="backrow">
        <button class="btn quiet small" @click=${()=>this.tag=""}>${Te("back","s")} ${We("all_recipes")}</button>
      </div>
      <header class="sec-head">
        <h2 class="t2">${this.tag}</h2>
        ${e.length?j`<span class="meta">${Be("count_recipes",e.length)}</span>`:Z}
      </header>
      ${this.cookbookState(4)??(e.length?this.grid(e.map(Ks),{where:t=>e[t].tags.find(e=>e!==this.tag)??(Rt(e[t].source)||We("cookbook"))}):j`<p class="hint">${We("category_empty")}</p>`)}
    `}cookbook(){const e=this.cookbookState(4);if(e)return e;const t=[...wi.saved].sort(Zs),i=[...wi.hiddenRecipes].sort(Zs);if(!t.length&&!i.length)return this.gap(We("cookbook_empty"));const n=wi.shelves(t),s=new Set(["",...n.map(e=>e.tag),...i.length?[Bs]:[]]),a=s.has(this.shelf)?this.shelf:"",o=[{value:"",label:We("shelf_all"),sub:String(t.length)},...n.map(e=>({value:e.tag,label:e.tag,sub:String(e.count)})),...i.length?[{value:Bs,label:We("shelf_hidden"),sub:String(i.length),aside:!0}]:[]],r=o.find(e=>e.value===a)?.label??"";let l;if(a===Bs)l=j`<p class="hint">${We("hidden_hint")}</p>
        ${this.grid(i.map(Ks),{where:e=>i[e].tags[0]??(Rt(i[e].source)||We("cookbook"))})}`;else{const e=a?t.filter(e=>e.tags.includes(a)):t;l=e.length?this.grid(e.map(Ks),{kept:!0,where:t=>e[t].tags.find(e=>e!==a)??(Rt(e[t].source)||We("cookbook"))}):this.gap(We("pick_cookbook_empty"))}return j`
      <h2 class="sr">${Be("cookbook_count",a===Bs?i.length:a?n.find(e=>e.tag===a)?.count??0:t.length)}</h2>
      <efa-tabs class="shelf-tabs" scrolling ground label=${We("shelves_label")} .options=${o} .value=${a} @change=${e=>this.shelf=e.detail}></efa-tabs>
      <div class="shelf" role="tabpanel" aria-label=${r}>${l}</div>
    `}choose(e){"suche"!==e&&(this.q="",this.search(0),this.tag="",this.tab=e)}render(){const e=this.q.trim(),t="phone"!==$i.layout,i=[...e?[{value:"suche",label:We("tab_search")}]:[],{value:"entdecken",label:We("tab_discover")},{value:"kochbuch",label:We("cookbook")}],n=e?"suche":this.tab,s=j`<label class="input search">
      ${Te("search")}
      <input
        type="search"
        id="recipe-search"
        placeholder=${We("recipes_search")}
        aria-label=${We("recipes_search_label")}
        enterkeyhint="search"
        autocomplete="off"
        .value=${this.q}
        @input=${this.onInput}
        @keydown=${e=>{"Enter"!==e.key||this.web||this.search(0)}}
      />
      ${this.q?j`<button class="icon-btn" aria-label=${We("search_clear")} @click=${this.clear}>${Te("x")}</button>`:Z}
    </label>`,a=e?this.results(e):"kochbuch"===this.tab?this.cookbook():this.tag?this.category():this.discover();return j`<div class="page ${$i.layout} ${$i.navTop?"top":""}">
      <header class="field">
        <div class="field-in">
          <div class="word-row">
            <h1 class="word">${We("recipes_word")}</h1>
            ${t?s:Z}
          </div>
          ${t?Z:s}
          <efa-tabs label=${We("recipes_view")} .options=${i} .value=${n} @change=${e=>this.choose(e.detail)}>
            <button class="tab open add" aria-label=${We("recipe_add")} @click=${()=>$i.openSheet({kind:"link"})}>${Te("plus","s")}<span>${We("recipe_add_short")}</span></button>
          </efa-tabs>
        </div>
      </header>
      <div class="body">
        <div class="panel" role="tabpanel" aria-label=${i.find(e=>e.value===n)?.label??""}>${a}</div>
      </div>
    </div>`}};e([ze()],Vs.prototype,"q",void 0),e([ze()],Vs.prototype,"tab",void 0),e([ze()],Vs.prototype,"tag",void 0),e([ze()],Vs.prototype,"shelf",void 0),e([ze()],Vs.prototype,"web",void 0),e([ze()],Vs.prototype,"webFailure",void 0),Vs=e([Ve("efa-view-recipes")],Vs);const Gs={mode:"laden",done:!1},Ys=e=>e.trim().toLocaleLowerCase(),Js=o`
  .rows > li {
    display: flex;
    align-items: center;
    gap: 4px;
    border-top: 1px solid var(--ef-rule);
  }
  .item {
    --gap: 14px;
    flex: 1;
    min-width: 0;
    min-height: 56px;
    padding: 8px 0;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) fit-content(45%) auto;
    align-items: center;
    row-gap: 2px;
    font-size: 17px;
    line-height: 1.3;
  }
  .phone .item {
    --gap: 10px;
    min-height: 48px;
    padding: 2px 0;
  }
  .item > .box {
    grid-row: 1;
    grid-column: 1;
    margin-right: var(--gap);
  }
  .item .txt {
    display: contents;
  }
  .item .name {
    grid-row: 1;
    grid-column: 2;
  }
  .item .sub {
    grid-column: 2 / -1;
  }
  .item .qty {
    grid-row: 1;
    grid-column: 3;
    margin-left: var(--gap);
  }
  .item .from {
    grid-row: 1;
    grid-column: 4;
    margin-left: var(--gap);
  }
  .txt {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 2px;
  }
  .name {
    overflow-wrap: anywhere;
    text-wrap: pretty;
  }
  .sub {
    font-size: 14px;
    line-height: 1.3;
    color: var(--ef-ink-2);
    overflow-wrap: anywhere;
    text-wrap: pretty;
  }
  .qty {
    color: var(--ef-ink-2);
    font-size: 16px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .from {
    display: flex;
    flex: none;
  }
  .from efa-photo {
    width: 28px;
    box-shadow: 0 0 0 2px var(--ef-card);
  }
  .from efa-photo + efa-photo {
    margin-left: -8px;
  }
  .item.on .name,
  .item.on .qty {
    color: var(--ef-ink-2);
    text-decoration: line-through;
  }
  .rows .icon-btn {
    margin-right: -10px;
    color: var(--ef-ink-2);
  }
  
  .phone .rows .icon-btn {
    margin-left: -6px;
  }
  @media (hover: hover) {
    .rows .icon-btn:hover {
      color: var(--ef-ink);
    }
  }
  .item[aria-disabled="true"] {
    cursor: progress;
  }
`;let Qs=class extends ce{constructor(){super(),this.mode=Gs.mode,this.text="",this.adding=!1,this.sending=!1,this.fieldError="",this.unsure=null,this.showDone=Gs.done,this.leaving=new Set,this.pull=0,this.reloading=!1,this.blurTimer=0,this.pullFrom=null,this.panelEl=null,this.onTouchStart=e=>{this.pullFrom=Pe.scrollY()<=0&&1===e.touches.length&&!$i.sheet?e.touches[0].clientY:null},this.onTouchMove=e=>{if(null===this.pullFrom)return;const t=e.touches[0].clientY-this.pullFrom;Pe.scrollY()>0||t<=0?this.pull&&(this.pull=0):this.pull=Math.min(96,Math.round(.6*t))},this.onTouchEnd=()=>{const e=this.pull>=72;this.pullFrom=null,this.pull=0,e&&this.reload()},this.onFocusIn=()=>{window.clearTimeout(this.blurTimer),this.adding=!0},this.onFocusOut=e=>{const t=e.relatedTarget;t&&e.currentTarget.contains(t)||(this.blurTimer=window.setTimeout(()=>this.adding=!1,250))},new xi(this,wi,$i,bn)}connectedCallback(){super.connectedCallback(),this.stopWatch=wi.watchShop(),this.addEventListener("touchstart",this.onTouchStart,{passive:!0}),this.addEventListener("touchmove",this.onTouchMove,{passive:!0}),this.addEventListener("touchend",this.onTouchEnd),this.addEventListener("touchcancel",this.onTouchEnd)}disconnectedCallback(){super.disconnectedCallback(),this.stopWatch?.(),window.clearTimeout(this.blurTimer),this.removeEventListener("touchstart",this.onTouchStart),this.removeEventListener("touchmove",this.onTouchMove),this.removeEventListener("touchend",this.onTouchEnd),this.removeEventListener("touchcancel",this.onTouchEnd)}updated(){const e=this.renderRoot.querySelector(".panel");if(e!==this.panelEl){this.panelEl=e;const t=this.renderRoot.querySelector("efa-tabs");t&&(t.panel=e)}}async reload(){if(this.reloading)return;this.reloading=!0;const e=await wi.loadShop(!0);this.reloading=!1,!e.ok&&wi.shop&&$i.fail(We("shop_reload_failed"))}get input(){return this.renderRoot.querySelector("#shop-add")}submit(e,t=!1){const i=e.replace(/\s+/g," ").trim();i&&!this.sending&&(t&&this.input?.focus(),this.send(i,this.unsure?.text===i?this.unsure.id:"function"==typeof crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),e=>e.toString(16).padStart(2,"0")).join(""),t))}async send(e,t,i){if(this.sending)return;this.sending=!0,this.fieldError="";const n=await Cn(e,t,()=>{this.send(e,t,i)});this.sending=!1,n.ok?(this.unsure=null,i||this.text.replace(/\s+/g," ").trim()!==e||(this.text="")):"invalid_text"===n.failure.code?(this.unsure=null,this.fieldError=We("shop_invalid_add"),i&&(this.text=e)):this.unsure={text:e,id:t}}keepFocus(e,t,i){const n=[...this.renderRoot.querySelectorAll(t)],s=n.findIndex(t=>t.dataset.id===String(e));return s<0||this.renderRoot.activeElement!==n[s]?()=>{}:()=>{this.updateComplete.then(()=>{const e=[...this.renderRoot.querySelectorAll(t)];(e[Math.min(s,e.length-1)]??this.renderRoot.querySelector(i))?.focus()})}}check(e){if(this.leaving.has(e.item_id)||wi.shopPending(e.item_id))return;const t=this.keepFocus(e.item_id,".cols [role=checkbox]","#shop-add");if(matchMedia("(prefers-reduced-motion: reduce)").matches)return Mn(e),void t();this.leaving=new Set(this.leaving).add(e.item_id),window.setTimeout(()=>{Mn(e);const i=new Set(this.leaving);i.delete(e.item_id),this.leaving=i,t()},320)}uncheck(e){const t=this.keepFocus(e.item_id,".done [role=checkbox]",".fold");Fn(e),t()}static{this.styles=[Re,Ce,Me,Js,o`
      .word-row {
        justify-content: flex-start;
        gap: 12px;
      }
      .word-row .word {
        margin-right: auto;
      }
      .desk .word-row .word {
        margin-right: 0;
      }
      .desk .status {
        margin-bottom: 14px;
      }
      .word-row .icon-btn {
        margin-bottom: -2px;
        color: var(--ef-on-linen);
      }
      
      .desk .word-row .icon-btn {
        margin-bottom: 14px;
      }
      @media (hover: hover) {
        .word-row .icon-btn:hover:not([disabled]) {
          background: var(--ef-linen-2);
        }
      }
      .spin .ic {
        animation: spin 0.9s linear infinite;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
      
      .pull {
        display: flex;
        align-items: flex-end;
        justify-content: center;
        gap: 8px;
        overflow: hidden;
        font-size: 15px;
        font-weight: 600;
        color: var(--ef-on-linen-2);
      }
      .pull.go {
        color: var(--ef-on-linen);
      }

      
      .field .input {
        border-color: transparent;
      }
      .adder {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
        margin-top: 12px;
      }
      .tablet .adder {
        grid-template-columns: minmax(0, 360px) minmax(0, 1fr);
        align-items: start;
        gap: 14px;
      }
      .desk .adder {
        flex: 0 1 780px;
        min-width: 0;
        grid-template-columns: minmax(0, 360px) minmax(0, 1fr);
        align-items: start;
        gap: 14px;
        margin: 0 0 14px auto;
      }
      .input.bad {
        border-color: var(--ef-danger);
        border-radius: 10px 10px 0 0;
      }
      
      .field .error {
        margin: 0;
        padding: 10px 14px 12px;
        border: 2px solid var(--ef-danger);
        border-top: 0;
        border-radius: 0 0 10px 10px;
        background: var(--ef-card);
      }
      .input[aria-busy="true"] .ic {
        opacity: 0.45;
      }
      .sugg {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        margin: 0 calc(-1 * var(--ef-gr)) 0 calc(-1 * var(--ef-gl));
        padding: 4px var(--ef-gr) 4px var(--ef-gl);
        scrollbar-width: none;
      }
      
      .tablet .sugg,
      .desk .sugg {
        flex-wrap: nowrap;
        overflow-x: auto;
        overflow-y: hidden;
        margin: 0;
        padding: 4px;
      }
      .sugg::-webkit-scrollbar {
        display: none;
      }
      .sugg button {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 44px;
        padding: 0 14px 0 10px;
        border-radius: 10px;
        border: 2px dashed color-mix(in srgb, var(--ef-on-linen) 60%, transparent);
        font-size: 15px;
        font-weight: 650;
        white-space: nowrap;
        transition: background-color 0.15s, border-color 0.15s;
      }
      @media (hover: hover) {
        .sugg button:hover {
          background: var(--ef-linen-2);
          border-color: var(--ef-on-linen);
        }
      }
      efa-tabs {
        display: block;
        margin-top: 14px;
      }
      .tablet efa-tabs {
        margin-top: 24px;
      }
      .desk efa-tabs {
        margin-top: 22px;
      }

      :host {
        container: shop-view / inline-size;
      }
      
      .list,
      .panel > .msg {
        border-top: 0;
      }
      .list {
        padding: 10px 16px 16px;
      }
      .tablet .list,
      .desk .list {
        padding: 8px 24px 24px;
      }
      .list-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px 24px;
        padding: 12px 0 16px;
        border-bottom: 1px solid var(--ef-rule);
      }
      .phone .list-top {
        flex-wrap: nowrap;
        gap: 10px;
        padding: 4px 0 10px;
      }
      .phone .list-top .btn {
        min-height: 44px;
        padding: 0 14px;
        font-size: 15px;
        white-space: nowrap;
      }
      .tablet .cols {
        columns: 2;
        column-gap: 40px;
        column-rule: 1px solid var(--ef-rule);
      }
      .desk .cols {
        columns: 3;
        column-gap: 44px;
        column-rule: 1px solid var(--ef-rule);
      }
      .desk .cols.by,
      .tablet .cols.by {
        columns: 2;
      }
      
      @container shop-view (max-width: 1279px) {
        .desk .cols {
          columns: 2;
        }
      }
      .group {
        break-inside: avoid;
        padding-top: 14px;
      }
      .phone .group {
        padding-top: 1px;
      }
      .ghead {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 40px;
      }
      .phone .ghead:not(.by) {
        min-height: 26px;
      }
      .ghead h2 {
        flex: 1;
        min-width: 0;
      }
      .ghead .n {
        font-size: 14px;
        font-weight: 600;
        color: var(--ef-ink-2);
        font-variant-numeric: tabular-nums;
      }
      .group.by {
        padding-top: 18px;
      }
      .group.by + .group.by {
        margin-top: 6px;
      }
      .ghead.by {
        flex-wrap: wrap;
        row-gap: 10px;
        min-height: 56px;
        padding-bottom: 12px;
      }
      .gthumb {
        width: 48px;
        flex: none;
      }
      .gmark {
        width: 48px;
        height: 48px;
        flex: none;
        display: grid;
        place-items: center;
        background: var(--ef-ground-2);
        color: var(--ef-ink-2);
      }
      .gtxt {
        flex: 1 1 150px;
        min-width: 0;
      }
      .gtxt .meta {
        margin-top: 2px;
      }
      .buyer {
        width: 188px;
        flex: none;
      }
      .phone .ghead.by .gtxt {
        flex: 1 1 calc(100% - 60px);
      }
      .phone .buyer {
        width: 100%;
      }
      .quiet .item {
        color: var(--ef-ink-2);
      }
      .group.quiet .ghead h2 {
        color: var(--ef-ink-2);
      }
      .after {
        margin-top: 16px;
        padding: 6px 16px 12px;
      }
      .tablet .after,
      .desk .after {
        padding: 8px 24px 16px;
      }
      .after .ghead {
        min-height: 44px;
      }
      
      .tablet .after .rows {
        columns: 2;
        column-gap: 40px;
        column-rule: 1px solid var(--ef-rule);
      }
      .desk .after .rows {
        columns: 3;
        column-gap: 44px;
        column-rule: 1px solid var(--ef-rule);
      }
      @container shop-view (max-width: 1279px) {
        .desk .after .rows {
          columns: 2;
        }
      }
      .after .rows > li {
        break-inside: avoid;
      }
      .cart .rows > li {
        min-height: 56px;
        padding: 6px 0;
        gap: 12px;
      }
      .cart .txt {
        font-size: 17px;
        line-height: 1.3;
      }
      .cart .btn {
        flex: none;
        margin-right: -12px;
      }
      .cart .note {
        max-width: 65ch;
        margin: 6px 0 4px;
        font-size: 15px;
        line-height: 1.4;
      }
      .fold {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 52px;
        margin-top: 12px;
      }
      .fold .ic {
        transition: transform 0.16s;
      }
      .fold[aria-expanded="true"] .ic {
        transform: rotate(180deg);
      }
      .fold + .after {
        margin-top: 0;
      }
      .done .hint {
        max-width: 65ch;
        padding: 8px 0 10px;
        font-size: 15px;
      }
      .none {
        display: grid;
        gap: 14px;
        justify-items: start;
        padding: 28px 16px 30px;
      }
      .tablet .none,
      .desk .none {
        padding: 44px 24px 48px;
      }
      .none .hint {
        margin-bottom: 4px;
      }
      .stale {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin: 12px 0 0;
        font-size: 15px;
        line-height: 1.4;
        font-weight: 600;
        color: var(--ef-danger);
      }
      .skel.line {
        height: 22px;
        margin: 17px 0;
      }
      .skel.line:nth-child(3n) {
        width: 64%;
      }
      .skel.line:nth-child(3n + 1) {
        width: 82%;
      }
    `]}alsoFor(e){const t=e.group.startsWith("recipe:")?Number(e.group.slice(7)):null,i=An(e).filter(e=>e.id!==t&&e.name);return i.length?We("shop_also_for",{names:Pn(i.map(e=>e.name))}):""}row(e,t){const i=this.leaving.has(e.item_id),n=wi.shopPending(e.item_id),s=t?[]:An(e).map(e=>wi.cook(e.id)).filter(e=>!!e?.photo).slice(0,2),a=[e.sent_uncertain?We("shop_maybe_short"):"",e.cart_hint?We("shop_cart_hint",{qty:e.cart_hint}):"",t?this.alsoFor(e):""].filter(Boolean),o=e.description?`${e.name}, ${e.description}`:e.name;return j`<li>
      <button class="item ${i?"on":""}" role="checkbox" data-id=${e.item_id} aria-checked=${i?"true":"false"} aria-label=${o} aria-disabled=${n?"true":"false"} @click=${()=>this.check(e)}>
        <span class="box">${i?Te("check","s"):Z}</span>
        <span class="txt"><span class="name">${e.name}</span>${a.map(e=>j`<span class="sub">${e}</span>`)}</span>
        ${e.description?j`<span class="qty">${e.description}</span>`:Z}
        ${s.length?j`<span class="from" aria-hidden="true">${s.map(e=>j`<efa-photo .photo=${e.photo} ratio="1 / 1" sizes="28px" label=${e.name}></efa-photo>`)}</span>`:Z}
      </button>
      <button class="icon-btn" aria-label=${We("shop_more_about",{name:e.name})} aria-haspopup="dialog" @click=${()=>$i.openSheet({kind:"shop-item",id:e.item_id})}>${Te("kebab")}</button>
    </li>`}byAisle(e,t){const i=wi.picnicSetUp,n=t.filter(e=>!i||"picnic"!==e.buyer),s=i?t.filter(e=>"picnic"===e.buyer):[],a=e.departments.map(e=>e.key),o=a[a.length-1]??"other";return j`<div class="cols">
      ${e.departments.map(e=>{const t=n.filter(t=>(e=>a.includes(e.department)?e.department:o)(t)===e.key);return t.length?j`<section class="group">
          <header class="ghead"><h2 class="label">${oi(e.name)}</h2><span class="n">${t.length}</span></header>
          <ul class="rows">${t.map(e=>this.row(e,!1))}</ul>
        </section>`:Z})}
      ${s.length?j`<section class="group quiet">
            <header class="ghead"><h2 class="label">${We("shop_comes_picnic")}</h2><span class="n">${s.length}</span></header>
            <ul class="rows">${s.map(e=>this.row(e,!1))}</ul>
          </section>`:Z}
    </div>`}byRecipe(e,t){const i=wi.picnicSetUp,n=e.groups.filter(e=>"free"!==e.key),s=new Set(n.map(e=>e.key)),a=e.groups.find(e=>"free"===e.key)??{key:"free",kitchenowl_id:null,name:null,dates:[],buyer:"self",count:0};return j`<div class="cols by">
      ${[...n,a].map(e=>{const n=(e=>t.filter(t=>"free"===e.key?!s.has(t.group):t.group===e.key))(e);if(!n.length)return Z;const a=null!==e.kitchenowl_id?wi.cook(e.kitchenowl_id):void 0,o="free"===e.key?We("shop_without_recipe"):Pt(a?.name??e.name??"").title||We("shop_without_recipe"),r=e.dates.length?e.dates.map(e=>Ei(e)).join(", "):Be("shop_things",n.length);return j`<section class="group by" aria-label=${o}>
          <header class="ghead by">
            ${"free"===e.key?j`<span class="gmark">${Te("list")}</span>`:j`<efa-photo class="gthumb" .photo=${a?.photo??null} ratio="1 / 1" sizes="48px" label=${o}></efa-photo>`}
            <div class="gtxt">
              <h2 class="t3"><efa-clamp .lines=${2} .text=${o}></efa-clamp></h2>
              <p class="meta">${r}</p>
            </div>
            ${i?j`<efa-segmented
                  class="buyer"
                  label=${We("shop_buyer_label",{name:o})}
                  .options=${[{value:"self",label:We("shop_buyer_self")},{value:"picnic",label:We("shop_buyer_picnic")}]}
                  .value=${e.buyer}
                  @change=${t=>{return i=e.key,n="picnic"===t.detail?"picnic":"self",void wi.setBuyer(i,n).then(e=>{e.ok||$i.fail(Pi("shop_buyer_failed",e.failure))});var i,n}}
                ></efa-segmented>`:Z}
          </header>
          <ul class="rows">${n.map(e=>this.row(e,!0))}</ul>
        </section>`})}
    </div>`}cart(e){const t=e.filter(ai),i=e.filter(e=>e.sent_uncertain);return t.length||i.length?j`<section class="card after cart" aria-label=${We("shop_cart")}>
      <header class="ghead"><h2 class="label">${We("shop_cart")}</h2><span class="n">${t.length+i.length}</span></header>
      <ul class="rows">
        ${t.map(e=>j`<li>
            <span class="txt"><span class="name">${e.name}</span></span>
            ${e.description?j`<span class="qty">${e.description}</span>`:Z}
            <button class="btn quiet small" aria-label=${We("shop_cart_undo",{name:e.name})} ?disabled=${wi.shopPending(e.item_id)} @click=${()=>function(e){const t=wi.picnicUndo(e,!0);t&&t.then(t=>{t.ok?$i.say(We("shop_cart_undone",{name:e.name})):$i.fail(Pi("shop_cart_undo_failed",t.failure))})}(e)}>${We("undo")}</button>
          </li>`)}
        ${i.map(e=>j`<li>
            <span class="txt"><span class="name">${e.name}</span></span>
            <button class="btn quiet small" aria-label=${We("shop_not_in_cart_for",{name:e.name})} ?disabled=${wi.shopPending(e.item_id)||!!bn.sending} @click=${()=>Ln(e)}>${We("shop_not_in_cart")}</button>
          </li>`)}
      </ul>
      ${i.length?j`<p class="note hint">${We("shop_maybe")}</p>`:Z}
    </section>`:Z}done(e){if(!e.done.length)return Z;return j`<button class="fold t3" aria-expanded=${this.showDone?"true":"false"} aria-controls="shop-done" @click=${()=>{this.showDone=Gs.done=!this.showDone}}>${We("shop_done_fold",{n:e.done.length})} ${Te("down","s")}</button>
      ${this.showDone?j`<section class="card after done" id="shop-done" aria-label=${We("shop_done_fold",{n:e.done.length})}>
            <p class="hint">${Be("shop_done_hint",e.done_days)}</p>
            <ul class="rows">
              ${e.done.map(e=>j`<li>
                  <button class="item on" role="checkbox" data-id=${e.item_id} aria-checked="true" aria-label=${We("shop_back_on_list",{name:e.name})} ?disabled=${wi.shopPending(e.item_id)} @click=${()=>this.uncheck(e)}>
                    <span class="box">${Te("check","s")}</span>
                    <span class="txt"><span class="name">${e.name}</span></span>
                    ${e.description?j`<span class="qty">${e.description}</span>`:Z}
                  </button>
                </li>`)}
            </ul>
          </section>`:Z}`}listTop(e){if(!wi.picnicSetUp)return Z;const t=e.filter(e=>"picnic"===e.buyer).length,i="phone"===$i.layout,n=jt({name:"picnic"});return t?j`<div class="list-top">
      <p class="meta">${Be(i?"shop_for_picnic":"shop_for_picnic_long",t)}</p>
      <a class="btn primary" href=${n} aria-label=${Be("shop_to_picnic_n",t)}>${i?We("shop_to_picnic"):Be("shop_to_picnic_n",t)}</a>
    </div>`:j`<div class="list-top">
        <p class="meta">${We("shop_picnic_none")}</p>
        <a class="btn secondary small" href=${n}>${We("shop_picnic_open")}</a>
      </div>`}suggestions(e){const t=Ys(this.text),i=new Set((e?.items??[]).filter(e=>!ai(e)).map(e=>Ys(e.name))),n=new Set,s=[],a=[...(e?.done??[]).map(e=>e.name),...wi.saved.flatMap(e=>e.items)];for(const e of a){const a=Ys(e);if(!(!a||n.has(a)||i.has(a)||t&&!a.includes(t)||a===t)&&(n.add(a),s.push(e.trim()),6===s.length))break}return s}adder(e){const t=this.adding||this.text.trim()?this.suggestions(e):[],i=!!this.fieldError;return j`<div class="adder" @focusin=${this.onFocusIn} @focusout=${this.onFocusOut}>
      <form
        @submit=${e=>{e.preventDefault(),this.submit(this.text)}}
      >
        <label class="input ${i?"bad":""}" aria-busy=${this.sending?"true":"false"}>
          ${Te("plus")}
          <input
            id="shop-add"
            type="text"
            placeholder=${We("shop_add_placeholder")}
            aria-label=${We("shop_add_label")}
            aria-invalid=${i?"true":"false"}
            aria-describedby=${i?"shop-add-error":Z}
            enterkeyhint="done"
            autocomplete="off"
            maxlength="200"
            .value=${this.text}
            @input=${e=>{this.text=e.target.value,this.fieldError&&(this.fieldError="")}}
          />
          ${this.sending?j`<span class="sr" role="status">${We("shop_adding")}</span>`:Z}
        </label>
        ${i?j`<p class="error" id="shop-add-error" role="alert">${Te("x","s")}<span>${this.fieldError}</span></p>`:Z}
      </form>
      ${t.length?j`<div class="sugg" role="group" aria-label=${We("shop_suggest_label")}>
            ${t.map(e=>j`<button type="button" aria-label=${We("shop_suggest_add",{name:e})} @click=${()=>this.submit(e,!0)}>${Te("plus","s")} ${e}</button>`)}
          </div>`:Z}
    </div>`}skeleton(){return j`<div class="card list" aria-busy="true">
      ${tn()}
      <div aria-hidden="true">${Array.from({length:7},()=>j`<div class="skel line"></div>`)}</div>
    </div>`}render(){const e=wi.shopState,t="ready"===e?wi.shop:null,i=t?t.items.filter(e=>!ai(e)):[],n="desk"===$i.layout,s=this.adder(t),a=this.pull>=72,o=this.reloading||wi.shopBusyReading&&"ready"!==e;return j`<div class="page ${$i.layout} ${$i.navTop?"top":""}">
      <header class="field">
        <div class="field-in">
          ${this.pull?j`<div class="pull ${a?"go":""}" style="height: ${this.pull}px" role="status">${Te("refresh","s")} ${a?We("shop_pull"):""}</div>`:Z}
          <div class="word-row">
            <h1 class="word">${We("shop_word")}</h1>
            ${t?j`<p class="status">${Be("shop_open",i.length)}</p>`:Z}
            <button class="icon-btn ${o?"spin":""}" aria-label=${We("shop_reload")} ?disabled=${this.reloading} @click=${()=>this.reload()}>${Te("refresh")}</button>
            ${n?s:Z}
          </div>
          ${n?Z:s}
          <efa-tabs
            label=${We("shop_tabs_label")}
            .options=${[{value:"laden",label:We("shop_by_aisle")},{value:"rezept",label:We("shop_by_recipe")}]}
            .value=${this.mode}
            @change=${e=>{this.mode=Gs.mode="rezept"===e.detail?"rezept":"laden"}}
          ></efa-tabs>
        </div>
      </header>
      <div class="body">
        <div class="panel" role="tabpanel" aria-label=${"laden"===this.mode?We("shop_by_aisle"):We("shop_by_recipe")}>
          ${"error"===e?en(En(wi.shopFailure).failure,En(wi.shopFailure).place,()=>wi.retryShop()):t?i.length?j`<div class="card list">${this.listTop(i)} ${"laden"===this.mode?this.byAisle(t,i):this.byRecipe(t,i)}</div>`:j`<div class="card list none">
                    <h2 class="t1">${We("shop_all_done")}</h2>
                    <p class="hint">${We("shop_empty_hint")}</p>
                    <a class="btn secondary" href=${jt({name:"woche"})}>${We("shop_to_week")}</a>
                  </div>`:this.skeleton()}
        </div>
        ${t&&wi.shopFailure?j`<p class="stale" role="status">${Te("x","s")}<span>${We("shop_reload_failed")}</span></p>`:Z}
        ${t?this.cart(t.items):Z} ${t?this.done(t):Z}
      </div>
    </div>`}};e([ze()],Qs.prototype,"mode",void 0),e([ze()],Qs.prototype,"text",void 0),e([ze()],Qs.prototype,"adding",void 0),e([ze()],Qs.prototype,"sending",void 0),e([ze()],Qs.prototype,"fieldError",void 0),e([ze()],Qs.prototype,"showDone",void 0),e([ze()],Qs.prototype,"leaving",void 0),e([ze()],Qs.prototype,"pull",void 0),e([ze()],Qs.prototype,"reloading",void 0),Qs=e([Ve("efa-view-shopping")],Qs);let Xs=class extends ce{constructor(){super(),new xi(this,wi,$i)}static{this.styles=[Re,Ce,Me,Ws,o`
      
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

    `]}tab(e,t,i){const n=e.entries[0],s=ht(e.date),a=e.date===t,o=a?"on":`${e.date<t?"done":""} ${n?"":e.note?"note":"open"}`,r=j`<b>${pt(e.date)}</b>`,l=e=>i?j`<efa-clamp class="tt" drop .lines=${1} .text=${e}></efa-clamp>`:Z;if(n){const{title:e}=Pt(n.name);return j`<a class="tab ${o}" href=${n.id>0?jt({name:"rezept",ref:Ct(n.id)}):Z} aria-label=${We("day_is",{day:s,what:e})} aria-current=${a?"date":Z}>
        ${r}${l(Et(n.name))}
      </a>`}return e.note?j`<button class="tab ${o}" aria-label=${We("day_is",{day:s,what:e.note})} aria-current=${a?"date":Z} @click=${()=>$i.openSheet({kind:"note",date:e.date})}>
        ${r}${l(e.note)}
      </button>`:j`<button class="tab ${o}" aria-label=${We("day_free",{day:s})} aria-current=${a?"date":Z} @click=${()=>$i.openSheet({kind:"pick",date:e.date})}>
      ${r}${l(We("open_lc"))}
    </button>`}today(e,t){const i=e.date,n=e.entries[0];if(!n)return j`<article class="card red today none">
        <div class="in">
          ${e.note?j`<div>
                  <h2 class="t1">${e.note}</h2>
                  <p class="sub">${We("today_note")}</p>
                </div>
                <div class="acts">
                  <button class="btn secondary" @click=${()=>$i.openSheet({kind:"pick",date:i})}>${We("pick_anyway")}</button>
                  <button class="btn quiet" @click=${()=>$i.openSheet({kind:"note",date:i})}>${We("note_change")}</button>
                </div>`:j`<h2 class="t1">${We("today_none")}</h2>
                <button class="btn primary" @click=${()=>$i.openSheet({kind:"pick",date:i})}>${We("pick_dish")}</button>`}
        </div>
      </article>`;const s=wi.cook(n.id),{title:a,sub:o}=Pt(n.name),r=[Rt(s?.source)||We("cookbook"),...(s?.tags??[]).slice(0,2)].join(" · "),l=[_t(s?.minutes),n.servings?bt(n.servings):""].filter(Boolean),c=Ct(n.id),d=n.id>0?jt({name:"rezept",ref:c}):Z;return j`<article class="card red today has">
      <a class="photo" href=${d} tabindex="-1" aria-hidden="true">
        <efa-photo .photo=${n.photo} ratio=${t?"fill":"179 / 113"} sizes=${"desk"===$i.layout?"40vw":t?"54vw":"100vw"} eager label=${n.name}></efa-photo>
      </a>
      <div class="in">
        <a class="txt" href=${d}>
          <h2 class="t1"><efa-clamp .lines=${3} .text=${a}></efa-clamp></h2>
          ${o?j`<p class="sub"><efa-clamp .lines=${2} .text=${o}></efa-clamp></p>`:Z}
          ${l.length?j`<p class="facts">${l.map(e=>j`<span>${e}</span>`)}</p>`:Z}
          <p class="label">${r}</p>
        </a>
        <div class="actions">
          <a class="btn primary" href=${n.id>0?jt({name:"kochen",ref:c}):Z}>${We("cook_now")}</a>
          ${t?j`<a class="btn secondary" href=${d}>${We("recipe_view")}</a>`:Z}
        </div>
        ${e.entries.length>1?j`<p class="meta also">${Be("today_more",e.entries.length-1)}</p>`:Z}
      </div>
    </article>`}lead(e,t){const i="phone"!==$i.layout,n=wi.pending(t),s=wi.listOpen;return j`<div class="lead">
      ${this.today(wi.day(e),i)}
      <div class="side">
        ${wi.upcoming(2).map(e=>{const{title:t}=Pt(e.name),i=[_t(wi.cook(e.id)?.minutes),e.servings?bt(e.servings):""].filter(Boolean).join(" · ");return j`<a class="nx" href=${e.id>0?jt({name:"rezept",ref:Ct(e.id)}):Z}>
            <span class="dtab"><b>${ht(e.date)}</b> ${ut(e.date)}</span>
            <span class="card next">
              <span class="nt"><efa-clamp .lines=${2} .text=${t}></efa-clamp></span>
              ${i?j`<span class="meta">${i}</span>`:Z}
            </span>
          </a>`})}
        <section class="card listc">
          <a href=${jt({name:"einkauf"})}>
            <h2 class="t3">${null===s?We("list_plain"):s?Be("list_open",s):We("list_empty")} ${Te("right","s")}</h2>
            ${n.length?j`<p class="meta">${Be("list_missing",n.length)}</p>`:Z}
          </a>
          ${n.length?j`<button class="btn secondary small" @click=${()=>Ci(n)}>${We("list_put")}</button>`:Z}
        </section>
      </div>
    </div>`}skeleton(e){return j`<div class="lead" aria-busy="true">
      ${tn()}
      <div class="card red today ${e?"has":""}" aria-hidden="true">
        <div class="photo"><div class="skel"></div></div>
        <div class="in">
          <div class="skel plate"></div>
          <div class="skel plate short"></div>
          <div class="skel plate button"></div>
        </div>
      </div>
    </div>`}render(){const e=wi.boardState(),t="ready"===e,i=wi.today,n=wi.thisMonday;return j`<div class="page ${$i.layout} ${$i.navTop?"top":""}">
      <header class="field">
        <div class="field-in">
          <div class="word-row">
            <h1 class="word">${We("start_word")}</h1>
            ${t?j`<a class="status" href=${jt({name:"woche"})}>${We("start_planned",{n:wi.plannedDays(n)})} ${Te("right","s")}</a>`:Z}
          </div>
          ${t?j`<nav class="tabs days" aria-label=${We("start_week")}>${wi.week(n).map(e=>this.tab(e,i,"desk"===$i.layout))}</nav>`:j`<div class="tabs days" aria-hidden="true">${"error"===e?Z:Array.from({length:7},()=>j`<span class="tab wait"></span>`)}</div>`}
        </div>
      </header>
      <div class="body">
        ${t?this.lead(i,n):"error"===e?en(wi.planFailure,"start_failed",()=>wi.retry()):this.skeleton("phone"!==$i.layout)}
        ${"error"===e?Z:Os()}
      </div>
    </div>`}};Xs=e([Ve("efa-view-start")],Xs);let ea=class extends ce{constructor(){super(),this.chosen=null,this.drag=null,this.overDate="",this.refocus=!1,new xi(this,wi,$i)}static{this.styles=[Re,Ce,Me,o`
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
    `]}updated(){const e=this.renderRoot.querySelector("efa-tabs"),t=this.renderRoot.querySelector("[role=tabpanel]");if(e&&e.panel!==t&&(e.panel=t),this.refocus){this.refocus=!1;const e=this.renderRoot.querySelector(".state .t3");e&&!this.renderRoot.querySelector(".state .primary, .bar .primary")&&(e.tabIndex=-1,e.focus({preventScroll:!0}))}}get monday(){return this.chosen??wi.thisMonday}choose(e){this.chosen=e===wi.thisMonday?null:e,wi.needWeek(e)}drop(e){const t=this.drag;this.drag=null,this.overDate="";const i=t&&wi.entry(t);t&&i&&t.date!==e&&Ri(i,t.date,e)}entry(e,t,i,n){const{title:s}=Pt(e.name),a="desk"===$i.layout,o=e.id>0?jt({name:"rezept",ref:Ct(e.id)}):Z,r=_t(wi.cook(e.id)?.minutes);return j`<article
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
          <h3 class="t3"><efa-clamp ?reserve=${"tablet"===$i.layout} .lines=${a?3:2} .text=${s}></efa-clamp></h3>
          <p class="facts">${r?j`<span>${r}</span>`:Z}${e.servings?j`<span>${bt(e.servings)}</span>`:Z}</p>
        </a>
        <button class="icon-btn" aria-label=${We("entry_more",{title:s})} ?disabled=${e.id<=0} @click=${()=>$i.openSheet({kind:"entry",id:e.id,date:t})}>${Te("more")}</button>
      </div>
    </article>`}day(e,t){const i="phone"===$i.layout,n=e.date<t,s=e.date===t,a=ht(e.date),o=e.entries.length>0||!!e.note,r="desk"===$i.layout,l=i?n?"1 / 1":"16 / 9":r?"4 / 5":"4 / 3",c=i?n?"72px":"100vw":r?"14vw":"31vw",d=r?pt(e.date):a,h=()=>$i.openSheet({kind:"pick",date:e.date}),p=()=>$i.openSheet({kind:"note",date:e.date});return j`<section
      class="day ${n?"past":""} ${s?"now":""} ${o?"":"free"} ${e.note&&!e.entries.length?"noted":""} ${this.overDate===e.date?"over":""}"
      aria-label="${a}, ${ut(e.date)}"
      @dragover=${t=>{this.drag&&(t.preventDefault(),this.overDate=e.date)}}
      @drop=${t=>{t.preventDefault(),this.drop(e.date)}}
    >
      <h2 class="dtab">${s?j`<b>${We("today")}</b> ${d}`:j`<b>${d}</b>`} ${ut(e.date)}</h2>
      ${e.entries.map(t=>this.entry(t,e.date,l,c))}
      ${e.note?j`<div class="card senf notec ${e.entries.length?"":"alone"}">
            <button class="note-text" aria-label=${We("note_edit",{note:e.note})} @click=${p}>${Te("note","s")}<span>${e.note}</span></button>
            ${e.entries.length?Z:i?j`<button class="icon-btn" aria-label=${We("dish_for",{day:a})} @click=${h}>${Te("plus")}</button>`:j`<button class="btn quiet small" aria-label=${We("dish_for",{day:a})} @click=${h}>${We("pick_dish")}</button>`}
          </div>`:Z}
      ${o?Z:j`<div class="slot empty">
            <button class="pick" aria-label=${We("dish_for",{day:a})} @click=${h}>${Te("plus")}<span>${We("pick_dish")}</span></button>
            <button class="btn quiet small" aria-label=${We("note_for",{day:a})} @click=${p}>${We("note_word")}</button>
          </div>`}
    </section>`}loose(e){return j`<section class="loose" aria-label=${We("loose_title")}>
      <h2 class="dtab"><b>${We("loose_title")}</b></h2>
      <ul class="card">
        ${e.map(e=>{const{title:t}=Pt(e.name),i=jt({name:"rezept",ref:Ct(e.id)});return j`<li>
            <article class="entry">
              <a class="media" href=${i} tabindex="-1" aria-hidden="true"><efa-photo .photo=${e.photo} ratio="fill" sizes="72px" label=${e.name}></efa-photo></a>
              <div class="loose-row">
                <a class="entry-text" href=${i}><h3 class="t3"><efa-clamp .lines=${2} .text=${t}></efa-clamp></h3></a>
                <div class="loose-acts">
                  <button class="btn quiet small" aria-label=${We("loose_day_for",{title:t})} @click=${()=>$i.openSheet({kind:"plan",dish:{ref:Ct(e.id),title:e.name,photo:e.photo,servings:e.servings}})}>
                    ${We("loose_day")}
                  </button>
                  <button class="icon-btn" aria-label=${We("loose_remove",{title:t})} @click=${()=>function(e){const t=wi.holdRemove(e.id,null);$i.say(We("loose_removed"),Si(t.cancel),()=>{t.commit().then(e=>{e.ok||$i.fail(Pi("remove_failed",e.failure))})})}(e)}>${Te("trash")}</button>
                </div>
              </div>
            </article>
          </li>`})}
      </ul>
    </section>`}render(){const e=wi.today,t=wi.thisMonday,i=ot(t,-7),n=this.monday,s="ready"===wi.boardState()||this.monday!==wi.thisMonday,a=[n<t?n:i,t,ot(t,7),ot(t,14)],o=[a[0]===i?We("week_last"):We("week_from",{date:ut(a[0])}),We("week_this"),We("week_next"),We("week_from",{date:ut(a[3])})],r=wi.boardState(n),l="ready"===r?wi.pending(n):[],c=wi.week(n),d=!l.length&&c.some(t=>t.date>=e&&t.entries.length),h=l.length>0&&!$i.navTop,p=wi.unscheduled,u=()=>{this.refocus=!0,Ci(l)},f="ready"===r?j`<div class="card state">
              <div class="txt">
                <p class="t3">${We("week_days_planned",{n:wi.plannedDays(n)})}</p>
                <p class="meta">
                  <span class="num">${mt(n)}</span>
                  ${l.length?j`<span>${Be("week_missing",l.length)}</span>`:Z}
                  ${d?j`<span>${We("week_listed")}</span>${Te("check","s")}`:Z}
                </p>
              </div>
              ${n<t?j`<div class="weeknav">
                    <button class="btn quiet small" @click=${()=>this.choose(ot(n,-7))}>${Te("back","s")} ${We("week_before")}</button>
                    ${n<i?j`<button class="btn quiet small" @click=${()=>this.choose(ot(n,7))}>${We("week_after")} ${Te("right","s")}</button>`:Z}
                  </div>`:l.length&&$i.navTop?j`<button class="btn primary" @click=${u}>${We("to_list")}</button>`:Z}
            </div>
            <div class="days">${c.map(t=>this.day(t,e))}</div>
            ${p.length?this.loose(p):Z}`:"error"===r?en(wi.weekFailure(n),"week_failed",()=>n===t?wi.retry():wi.retryWeek(n)):j`${tn()}
              <div class="days" aria-hidden="true">${Array.from({length:7},()=>j`<div class="skel"></div>`)}</div>`;return j`<div class="page ${$i.layout} ${$i.navTop?"top":""}" style=${h?"--ef-bar-h: 81px":""}>
      <header class="field">
        <div class="field-in">
          <div class="word-row"><h1 class="word">${We("week_word")}</h1></div>
          ${s?j`<efa-tabs
                fit
                label=${We("week_choose")}
                .options=${a.map((e,t)=>({value:e,label:o[t],sub:"ready"===wi.weekState(e)?We("week_count",{n:wi.plannedDays(e)}):""}))}
                .value=${n}
                @change=${e=>this.choose(e.detail)}
              ></efa-tabs>`:j`<div class="tabs wait" aria-hidden="true">${"error"===wi.boardState()?Z:Array.from({length:4},()=>j`<span class="tab wait"></span>`)}</div>`}
        </div>
      </header>
      <div class="body">
        <div class="panel ${s?"":"bare"}" role="tabpanel" aria-label="${o[a.indexOf(n)]}, ${mt(n)}" aria-busy=${"loading"===r||"idle"===r?"true":"false"}>${f}</div>
      </div>
      ${h?j`<div class="bar"><button class="btn primary block" @click=${u}>${We("to_list")}</button></div>`:Z}
    </div>`}};e([ze()],ea.prototype,"chosen",void 0),e([ze()],ea.prototype,"drag",void 0),e([ze()],ea.prototype,"overDate",void 0),ea=e([Ve("efa-view-week")],ea);const ta=()=>[{name:"start",label:We("nav_start"),icon:"home",href:jt({name:"start"})},{name:"woche",label:We("nav_week"),icon:"calendar",href:jt({name:"woche"})},{name:"rezepte",label:We("nav_recipes"),icon:"cards",href:jt({name:"rezepte"})},{name:"einkauf",label:We("nav_shopping"),icon:"basket",href:jt({name:"einkauf"})}],ia=()=>{let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e},na=(e,t)=>{for(let i=t;i;i=i.parentNode??(i instanceof ShadowRoot?i.host:null))if(i===e)return!0;return!1};let sa=class extends ce{constructor(){super(),this.hadSheet=!1,this.opener=null,this.page=Bt.epoch,this.onReturn=()=>{"visible"===document.visibilityState?wi.visit(Bt.route,!0):"hidden"===document.visibilityState&&this.onLeave()},this.onLeave=()=>{wi.flushPlanServings(),$i.hush()},this.toastRoom=0,new xi(this,wi,$i)}connectedCallback(){super.connectedCallback(),this.offRoute=Bt.subscribe(()=>this.onRoute()),Bt.epoch!==this.page&&(this.page=Bt.epoch,this.requestUpdate()),document.addEventListener("visibilitychange",this.onReturn),window.addEventListener("pagehide",this.onLeave),wi.visit(Bt.route,!0,!0)}disconnectedCallback(){super.disconnectedCallback(),this.offRoute?.(),document.removeEventListener("visibilitychange",this.onReturn),window.removeEventListener("pagehide",this.onLeave),this.onLeave()}onRoute(){const e=Bt.restore;$i.closeSheet(),wi.visit(Bt.route),this.requestUpdate();const t=Bt.epoch!==this.page;this.page=Bt.epoch,this.updateComplete.then(()=>setTimeout(()=>{Pe.scrollTo(e??0),t&&this.focusView()},0))}async focusView(){const e=ia();if(e&&e!==document.body&&!na(this,e)&&!na(e,this))return;const t=this.renderRoot.querySelector("main")?.firstElementChild;await(t?.updateComplete);const i=t?.shadowRoot?.querySelector("h1");i&&(i.tabIndex=-1,i.focus({preventScroll:!0}))}static{this.styles=[Re,Ce,o`
      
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
      .toast .acts {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 6px;
        margin-left: auto;
      }
      
      .toast.two {
        flex-wrap: wrap;
        max-width: min(760px, calc(100% - 24px));
        padding-bottom: 4px;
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
    `]}willUpdate(){$i.sheet&&!this.hadSheet&&(this.opener=ia())}updated(){const e=!!$i.sheet;if(!e&&this.hadSheet){const e=this.opener?.isConnected?this.opener:this.renderRoot.querySelector(".toast button");e?.focus({preventScroll:!0})}this.hadSheet=e,this.keepRoom()}keepRoom(){const e=$i.sheet?null:this.renderRoot.querySelector(".toast"),t=e?Math.ceil(e.getBoundingClientRect().height)+12:0;if(t===this.toastRoom)return;const i=Pe.scroller,n=!!i&&i.scrollTop>0&&i.scrollTop+i.clientHeight>=i.scrollHeight-2,s=t-this.toastRoom;this.toastRoom=t,this.style.setProperty("--ef-toast-room",`${t}px`),n&&s>0&&Pe.scrollTo(Pe.scrollY()+s)}view(e){switch(e.name){case"woche":return j`<efa-view-week></efa-view-week>`;case"rezepte":return j`<efa-view-recipes></efa-view-recipes>`;case"einkauf":return j`<efa-view-shopping></efa-view-shopping>`;case"picnic":return j`<efa-picnic></efa-picnic>`;case"rezept":return j`${we(Bt.epoch,j`<efa-view-recipe .ref=${e.ref}></efa-view-recipe>`)}`;case"kochen":return j`${we(Bt.epoch,j`<efa-view-cook .ref=${e.ref}></efa-view-cook>`)}`;case"aendern":return j`${we(Bt.epoch,j`<efa-view-edit .recipe=${e.id}></efa-view-edit>`)}`;case"neu":return j`${we(Bt.epoch,j`<efa-view-edit .recipe=${null}></efa-view-edit>`)}`;default:return j`<efa-view-start></efa-view-start>`}}sheet(e){let t,i="",n="",s="";switch(e.kind){case"pick":i=ft(e.date),n=We("pick_sub"),t=j`<efa-sheet-pick .date=${e.date}></efa-sheet-pick>`;break;case"plan":i=e.move?We("move_title"):We("plan_title"),n=Pt(e.dish.title).title,t=j`<efa-sheet-plan .dish=${e.dish} .from=${e.move??null}></efa-sheet-plan>`;break;case"entry":i=Pt(wi.entry(e)?.name??"").title,n=ft(e.date),t=j`<efa-sheet-entry .recipe=${e.id} .date=${e.date}></efa-sheet-entry>`;break;case"note":i=We("note_word"),n=ft(e.date),s="senf",t=j`<efa-sheet-note .date=${e.date}></efa-sheet-note>`;break;case"ingredients":{const s=wi.recipe(e.ref).servings;i=We("ingredients"),n=null!==s?Be("for_servings",s):"",t=j`<efa-sheet-ingredients .ref=${e.ref}></efa-sheet-ingredients>`;break}case"link":i=We("recipe_add"),t=j`<efa-sheet-link></efa-sheet-link>`;break;case"tags":i=We("tags_title"),n=Pt(e.title).title,t=j`<efa-sheet-tags .recipe=${e.id}></efa-sheet-tags>`;break;case"recipe":i=Pt(e.title).title,t=j`<efa-sheet-recipe .recipe=${e.id} heading=${e.title}></efa-sheet-recipe>`;break;case"leave":i=We("leave_title"),n=We("leave_sub"),t=j`<efa-sheet-leave .leave=${e.leave}></efa-sheet-leave>`;break;case"shop-item":{const s=wi.shop?.items.find(t=>t.item_id===e.id);i=s?.name??"",n=s?(e=>{const t=An(e).map(e=>e.name).filter(Boolean);return t.length?We("shop_for_dishes",{names:Pn(t)}):""})(s):"",t=j`<efa-sheet-shop-item .item=${e.id}></efa-sheet-shop-item>`;break}case"shop-aisle":i=We("shop_department_title"),n=wi.shop?.items.find(t=>t.item_id===e.id)?.name??"",t=j`<efa-sheet-shop-aisle .item=${e.id}></efa-sheet-shop-aisle>`;break;case"picnic-product":{const s=wi.shop?.items.find(t=>t.item_id===e.id);i=We(e.small?"picnic_small_title":"picnic_product_title",{name:s?.name??""}),n=e.small?s?.rest?We("picnic_small_sub",{rest:s.rest}):"":s?.description?(e=>{const t=fn(e);return/^\d+(?:[.,]\d+)?$/.test(e.trim())?We("picnic_product_sub_count",{n:t}):We("picnic_product_sub",{amount:t})})(s.description):We("shop_no_amount"),t=j`<efa-sheet-picnic-product .item=${e.id} .small=${e.small}></efa-sheet-picnic-product>`;break}case"picnic-send":i=We("picnic_confirm_title"),t=j`<efa-sheet-picnic-send></efa-sheet-picnic-send>`}return j`${we(e.kind,j`<efa-sheet heading=${i} sub=${n} edge=${s} ?wide=${"phone"!==$i.layout} @closed=${()=>$i.closeSheet()}>${t}</efa-sheet>`)}`}toast(e,t,i){const n=$i.sheet?"top: calc(12px + var(--ef-safe-top))":`bottom: calc(var(--ef-nav-h, 0px) + ${t}px${i?"":" + var(--ef-safe-bottom)"})`,s=!!e.more&&!!e.action;return j`<div class="toast ${s?"two":""}" role=${e.alert?"alert":"status"} style=${n}>
      <span>${e.text}</span>
      ${e.more||e.action?j`<div class="acts">
            ${e.more?j`<button @click=${()=>$i.act("more")}>${e.more.label}</button>`:Z}
            ${e.action?j`<button @click=${()=>$i.act()}>${e.action.label}</button>`:Z}
          </div>`:Z}
    </div>`}head(e,t,i){const n=j`<span class="date">${s=wi.today,dt({weekday:"long",day:"numeric",month:"long"}).format(at(s))}</span>`;var s;const a=$i.menu?j`<button class="icon-btn" aria-label=${We("menu")} @click=${()=>Pe.toggleMenu()}>${Te("menu")}</button>`:Z;return $i.navTop?j`<header class="head top" ?inert=${i}>
        <div class="head-in">
          ${a}
          <a class="brand" href=${jt({name:"start"})}>${We("app_name")}</a>
          <nav aria-label=${We("nav_label")}>${ta().map(e=>j`<a href=${e.href} aria-current=${t===e.name?"page":Z}>${e.label}</a>`)}</nav>
          <span class="grow"></span>
          ${n}
        </div>
      </header>`:e?j`<header class="head" ?inert=${i}>
      <div class="head-in">
        ${a}
        <span class="brand">${We("app_name")}</span>
        <span class="grow"></span>
        ${n}
      </div>
    </header>`:j`<div class="band"></div>`}render(){const e=Bt.route,t="start"===e.name||"woche"===e.name||"rezepte"===e.name||"einkauf"===e.name||"picnic"===e.name,i="kochen"===e.name,n=!$i.navTop&&t,s=(e=>"start"===e.name||"woche"===e.name?e.name:"einkauf"===e.name||"picnic"===e.name?"einkauf":"rezepte")(e),a=!!$i.sheet,o="aendern"===e.name||"neu"===e.name,r=$i.navTop||"woche"!==e.name?o||"desk"!==$i.layout&&("rezept"===e.name||"picnic"===e.name)?100:16:96;return j`<div class="app" style="--ef-nav-h: ${n?"calc(66px + max(12px, var(--ef-safe-bottom)))":"0px"}">
      ${i?Z:this.head(t,s,a)}
      <main ?inert=${a}>${this.view(e)}</main>
      ${n?j`<nav class="tabbar" aria-label=${We("nav_label")} ?inert=${a}>
            ${ta().map(e=>j`<a href=${e.href} aria-current=${s===e.name?"page":Z}>${Te(e.icon)}<span>${e.label}</span></a>`)}
          </nav>`:Z}
      ${$i.sheet?this.sheet($i.sheet):Z}
      ${$i.toast?we($i.toast.id,this.toast($i.toast,r,n)):Z}
    </div>`}};sa=e([Ve("efa-frame")],sa);const aa="eatfresh-fonts",oa=[{file:"archivo-latin-ext.woff2",range:"U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF"},{file:"archivo-latin.woff2",range:"U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"}];function ra(e){if(document.getElementById(aa))return;let t="";try{t=new URL(e).searchParams.get("v")??""}catch{}const i=document.createElement("style");i.id=aa,i.textContent=function(e){const t=e?`?v=${encodeURIComponent(e)}`:"",i=oa.map(e=>`@font-face {\n  font-family: "Archivo EF";\n  font-style: normal;\n  font-weight: 400 800;\n  font-stretch: 62% 125%;\n  font-display: swap;\n  src: url("/eatfresh_static/fonts/${e.file}${t}") format("woff2");\n  unicode-range: ${e.range};\n}\n`).join("");return i+'@font-face {\n  font-family: "Archivo EF Fallback Narrow";\n  src: local("HelveticaNeue-CondensedBold"), local("Helvetica Neue Condensed Bold"), local("Arial Narrow Bold"), local("ArialNarrow-Bold"), local("AvenirNextCondensed-Bold"), local("Roboto Condensed Bold"), local("RobotoCondensed-Bold");\n  font-weight: 100 900;\n  font-stretch: 50% 200%;\n  size-adjust: 105%;\n  ascent-override: 83.8%;\n  descent-override: 20%;\n  line-gap-override: 0%;\n}\n@font-face {\n  font-family: "Archivo EF Fallback";\n  src: local("Helvetica Neue"), local("HelveticaNeue"), local("Arial"), local("ArialMT");\n  font-weight: 100 549;\n  font-stretch: 50% 200%;\n  size-adjust: 98%;\n  ascent-override: 89.8%;\n  descent-override: 21.4%;\n  line-gap-override: 0%;\n}\n@font-face {\n  font-family: "Archivo EF Fallback";\n  src: local("Helvetica Neue Bold"), local("HelveticaNeue-Bold"), local("Arial Bold"), local("Arial-BoldMT");\n  font-weight: 550 900;\n  font-stretch: 50% 200%;\n  size-adjust: 96%;\n  ascent-override: 91.7%;\n  descent-override: 21.9%;\n  line-gap-override: 0%;\n}\n'}(t),document.head.appendChild(i)}class la extends HTMLElement{constructor(){super(...arguments),this.panel=null,this._hass=null,this._route=null,this._narrow=!1,this.scroller=null}set hass(e){this._hass=e,this.isConnected&&this.follow()}get hass(){return this._hass}set narrow(e){this._narrow=!!e,this.isConnected&&this.follow()}get narrow(){return this._narrow}set route(e){this._route=e,this.isConnected&&(Pe.prefix=this.basePath(),Bt.sync())}get route(){return this._route}connectedCallback(){if(ra(import.meta.url),!this.scroller){const e=this.attachShadow({mode:"open"}),t=document.createElement("style");t.textContent='\n:host {\n  --ef-linen: #1f4b3f;\n  --ef-linen-2: #2b5e50;\n  --ef-on-linen: #fcfbf7;\n  --ef-on-linen-2: #c5d6cc;\n  --ef-ground: #e7ede3;\n  --ef-ground-2: #d7e0d2;\n  --ef-card: #fcfbf7;\n  --ef-card-2: #eef0e8;\n  --ef-ink: #1b1f23;\n  --ef-ink-2: #56605a;\n  --ef-rule: #c7d3c1;\n  --ef-red: #d0473b;\n  --ef-on-red: #ffffff;\n  --ef-senf: #e3a417;\n  --ef-on-senf: #1b1f23;\n  --ef-primary: #1b1f23;\n  --ef-primary-2: #30373d;\n  --ef-on-primary: #fcfbf7;\n  --ef-danger: #ad3227;\n  --ef-tab: #fcfbf7;\n  --ef-on-tab: #1b1f23;\n  --ef-tab-done: #99aca4;\n  --ef-on-tab-done: #1b1f23;\n  --ef-scrim: rgba(17, 28, 24, 0.5);\n  --ef-shadow-sheet: 0 -10px 36px rgba(17, 28, 24, 0.2);\n  --ef-shadow-pop: 0 2px 6px rgba(17, 28, 24, 0.12), 0 10px 30px rgba(17, 28, 24, 0.22);\n\n  --ef-font: "Archivo EF", Archivo, "Archivo EF Fallback", "Helvetica Neue", Arial, ui-sans-serif, system-ui, sans-serif;\n  --ef-font-narrow: "Archivo EF", Archivo, "Archivo EF Fallback Narrow", "Arial Narrow", "Roboto Condensed", "Archivo EF Fallback", "Helvetica Neue", Arial, sans-serif;\n\n  --ef-max: 1440px;\n  --ef-edge: 4px;\n  --ef-safe-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));\n  --ef-safe-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));\n  --ef-safe-left: var(--safe-area-content-inset-left, var(--safe-area-inset-left, env(safe-area-inset-left, 0px)));\n  --ef-safe-right: var(--safe-area-content-inset-right, var(--safe-area-inset-right, env(safe-area-inset-right, 0px)));\n  --ef-gl: max(16px, var(--ef-safe-left));\n  --ef-gr: max(16px, var(--ef-safe-right));\n\n  color-scheme: light;\n  scrollbar-color: var(--ef-ink-2) transparent;\n}\n:host([data-ha-dark]) {\n  --ef-linen: #235447;\n  --ef-linen-2: #2f6657;\n  --ef-on-linen: #f3f1e8;\n  --ef-on-linen-2: #b9cdc2;\n  --ef-ground: #0f1513;\n  --ef-ground-2: #1c2622;\n  --ef-card: #19231f;\n  --ef-card-2: #25312c;\n  --ef-ink: #f1efe6;\n  --ef-ink-2: #a9b6ad;\n  --ef-rule: #2e3c37;\n  --ef-red: #d0473b;\n  --ef-on-red: #ffffff;\n  --ef-senf: #e3a417;\n  --ef-on-senf: #1b1f23;\n  --ef-primary: #f1efe6;\n  --ef-primary-2: #fbfaf2;\n  --ef-on-primary: #141a18;\n  --ef-danger: #ff9285;\n  --ef-tab: #151d1a;\n  --ef-on-tab: #f1efe6;\n  --ef-tab-done: #6a9182;\n  --ef-on-tab-done: #141a18;\n  --ef-scrim: rgba(0, 0, 0, 0.64);\n  --ef-shadow-sheet: 0 -10px 36px rgba(0, 0, 0, 0.5);\n  --ef-shadow-pop: 0 2px 6px rgba(0, 0, 0, 0.4), 0 10px 30px rgba(0, 0, 0, 0.5);\n  color-scheme: dark;\n}\n@container ef-panel (min-width: 700px) {\n  .ef-scroll {\n    --ef-gl: max(28px, var(--ef-safe-left));\n    --ef-gr: max(28px, var(--ef-safe-right));\n  }\n}\n@container ef-panel (min-width: 1100px) {\n  .ef-scroll {\n    --ef-gl: max(56px, var(--ef-safe-left));\n    --ef-gr: max(56px, var(--ef-safe-right));\n    --ef-edge: 5px;\n  }\n}\n:host {\n  display: block;\n  position: relative;\n  height: 100%;\n  overflow: hidden;\n  contain: layout paint;\n  container: ef-panel / inline-size;\n  background: var(--ef-ground);\n  color: var(--ef-ink);\n  -webkit-tap-highlight-color: transparent;\n}\n.ef-scroll {\n  position: absolute;\n  inset: 0;\n  overflow-x: hidden;\n  overflow-y: auto;\n  overscroll-behavior-y: contain;\n  -webkit-overflow-scrolling: touch;\n  background: var(--ef-ground);\n  color: var(--ef-ink);\n  font-family: var(--ef-font);\n  font-size: 16px;\n  line-height: 1.4;\n  -webkit-font-smoothing: antialiased;\n  -webkit-text-size-adjust: 100%;\n  text-size-adjust: 100%;\n}\n::selection {\n  background: var(--ef-senf);\n  color: var(--ef-on-senf);\n}\nimg { max-width: 100%; }\n[hidden] { display: none !important; }\n',this.scroller=document.createElement("div"),this.scroller.className="ef-scroll",e.append(t,this.scroller),e.addEventListener("click",e=>this.onClick(e))}Pe.host=this,Pe.scroller=this.scroller,Pe.prefix=this.basePath(),$i.followWidth(this),Bt.enter(),this.follow(),this.scroller.firstElementChild||this.mount()}basePath(){return this._route?.prefix?this._route.prefix.replace(/\/+$/,""):this.panel?.url_path?`/${this.panel.url_path}`:"/eatfresh"}follow(){const e=this._hass;if(!e)return;const t=!Pe.hass;Pe.hass=e,this.toggleAttribute("data-ha-dark",!!e.themes?.darkMode),$i.setMenu(this._narrow||"always_hidden"===e.dockedSidebar),Ie(e.locale?.language??e.language)&&this.scroller?.firstElementChild&&this.mount(),t&&wi.visit(Bt.route,!0)}mount(){this.scroller?.replaceChildren(document.createElement("efa-frame"))}onClick(e){if(e.defaultPrevented||0!==e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const t=e.composedPath().find(e=>e instanceof HTMLAnchorElement);if(!t||!t.hasAttribute("href")||t.target||t.hasAttribute("download"))return;const i=new URL(t.href,location.href);if(i.origin!==location.origin)return;e.preventDefault();const n=Pe.prefix;if(i.pathname===n||i.pathname.startsWith(`${n}/`))Bt.goPath(i.pathname);else{const e=()=>Pe.leave(`${i.pathname}${i.search}`);Bt.ask(e)&&e()}}}Ze("eatfresh-panel",la);
