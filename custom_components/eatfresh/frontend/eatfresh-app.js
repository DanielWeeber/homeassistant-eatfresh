function e(e,t,i,s){var n,a=arguments.length,o=a<3?t:null===s?s=Object.getOwnPropertyDescriptor(t,i):s;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)o=Reflect.decorate(e,t,i,s);else for(var r=e.length-1;r>=0;r--)(n=e[r])&&(o=(a<3?n(o):a>3?n(t,i,o):n(t,i))||o);return a>3&&o&&Object.defineProperty(t,i,o),o}"function"==typeof SuppressedError&&SuppressedError;const t=globalThis,i=t.ShadowRoot&&(void 0===t.ShadyCSS||t.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s=Symbol(),n=new WeakMap;let a=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==s)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(i&&void 0===e){const i=void 0!==t&&1===t.length;i&&(e=n.get(t)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&n.set(t,e))}return e}toString(){return this.cssText}};const o=(e,...t)=>{const i=1===e.length?e[0]:t.reduce((t,i,s)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[s+1],e[0]);return new a(i,e,s)},r=i?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const i of e.cssRules)t+=i.cssText;return(e=>new a("string"==typeof e?e:e+"",void 0,s))(t)})(e):e,{is:l,defineProperty:d,getOwnPropertyDescriptor:h,getOwnPropertyNames:c,getOwnPropertySymbols:p,getPrototypeOf:u}=Object,f=globalThis,g=f.trustedTypes,m=g?g.emptyScript:"",b=f.reactiveElementPolyfillSupport,v=(e,t)=>e,k={toAttribute(e,t){switch(t){case Boolean:e=e?m:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let i=e;switch(t){case Boolean:i=null!==e;break;case Number:i=null===e?null:Number(e);break;case Object:case Array:try{i=JSON.parse(e)}catch(e){i=null}}return i}},y=(e,t)=>!l(e,t),_={attribute:!0,type:String,converter:k,reflect:!1,useDefault:!1,hasChanged:y};Symbol.metadata??=Symbol("metadata"),f.litPropertyMetadata??=new WeakMap;let w=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=_){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const i=Symbol(),s=this.getPropertyDescriptor(e,i,t);void 0!==s&&d(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){const{get:s,set:n}=h(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:s,set(t){const a=s?.call(this);n?.call(this,t),this.requestUpdate(e,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??_}static _$Ei(){if(this.hasOwnProperty(v("elementProperties")))return;const e=u(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(v("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(v("properties"))){const e=this.properties,t=[...c(e),...p(e)];for(const i of t)this.createProperty(i,e[i])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,i]of t)this.elementProperties.set(e,i)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const i=this._$Eu(e,t);void 0!==i&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const i=new Set(e.flat(1/0).reverse());for(const e of i)t.unshift(r(e))}else void 0!==e&&t.push(r(e));return t}static _$Eu(e,t){const i=t.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((e,s)=>{if(i)e.adoptedStyleSheets=s.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const i of s){const s=document.createElement("style"),n=t.litNonce;void 0!==n&&s.setAttribute("nonce",n),s.textContent=i.cssText,e.appendChild(s)}})(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){const i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(void 0!==s&&!0===i.reflect){const n=(void 0!==i.converter?.toAttribute?i.converter:k).toAttribute(t,i.type);this._$Em=e,null==n?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(e,t){const i=this.constructor,s=i._$Eh.get(e);if(void 0!==s&&this._$Em!==s){const e=i.getPropertyOptions(s),n="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:k;this._$Em=s;const a=n.fromAttribute(t,e.type);this[s]=a??this._$Ej?.get(s)??a,this._$Em=null}}requestUpdate(e,t,i,s=!1,n){if(void 0!==e){const a=this.constructor;if(!1===s&&(n=this[e]),i??=a.getPropertyOptions(e),!((i.hasChanged??y)(n,t)||i.useDefault&&i.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,i))))return;this.C(e,t,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:n},a){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==n||void 0!==a)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),!0===s&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,i]of e){const{wrapped:e}=i,s=this[t];!0!==e||this._$AL.has(t)||void 0===s||this.C(t,void 0,i,s)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[v("elementProperties")]=new Map,w[v("finalized")]=new Map,b?.({ReactiveElement:w}),(f.reactiveElementVersions??=[]).push("2.1.2");const x=globalThis,$=e=>e,S=x.trustedTypes,z=S?S.createPolicy("lit-html",{createHTML:e=>e}):void 0,A="$lit$",T=`lit$${Math.random().toFixed(9).slice(2)}$`,C="?"+T,E=`<${C}>`,R=document,M=()=>R.createComment(""),D=e=>null===e||"object"!=typeof e&&"function"!=typeof e,F=Array.isArray,N="[ \t\n\f\r]",q=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,P=/-->/g,U=/>/g,L=RegExp(`>|${N}(?:([^\\s"'>=/]+)(${N}*=${N}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),I=/'/g,O=/"/g,B=/^(?:script|style|textarea|title)$/i,j=e=>(t,...i)=>({_$litType$:e,strings:t,values:i}),H=j(1),K=j(2),W=Symbol.for("lit-noChange"),Z=Symbol.for("lit-nothing"),V=new WeakMap,G=R.createTreeWalker(R,129);function J(e,t){if(!F(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==z?z.createHTML(t):t}class Y{constructor({strings:e,_$litType$:t},i){let s;this.parts=[];let n=0,a=0;const o=e.length-1,r=this.parts,[l,d]=((e,t)=>{const i=e.length-1,s=[];let n,a=2===t?"<svg>":3===t?"<math>":"",o=q;for(let t=0;t<i;t++){const i=e[t];let r,l,d=-1,h=0;for(;h<i.length&&(o.lastIndex=h,l=o.exec(i),null!==l);)h=o.lastIndex,o===q?"!--"===l[1]?o=P:void 0!==l[1]?o=U:void 0!==l[2]?(B.test(l[2])&&(n=RegExp("</"+l[2],"g")),o=L):void 0!==l[3]&&(o=L):o===L?">"===l[0]?(o=n??q,d=-1):void 0===l[1]?d=-2:(d=o.lastIndex-l[2].length,r=l[1],o=void 0===l[3]?L:'"'===l[3]?O:I):o===O||o===I?o=L:o===P||o===U?o=q:(o=L,n=void 0);const c=o===L&&e[t+1].startsWith("/>")?" ":"";a+=o===q?i+E:d>=0?(s.push(r),i.slice(0,d)+A+i.slice(d)+T+c):i+T+(-2===d?t:c)}return[J(e,a+(e[i]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),s]})(e,t);if(this.el=Y.createElement(l,i),G.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(s=G.nextNode())&&r.length<o;){if(1===s.nodeType){if(s.hasAttributes())for(const e of s.getAttributeNames())if(e.endsWith(A)){const t=d[a++],i=s.getAttribute(e).split(T),o=/([.?@])?(.*)/.exec(t);r.push({type:1,index:n,name:o[2],strings:i,ctor:"."===o[1]?ie:"?"===o[1]?se:"@"===o[1]?ne:te}),s.removeAttribute(e)}else e.startsWith(T)&&(r.push({type:6,index:n}),s.removeAttribute(e));if(B.test(s.tagName)){const e=s.textContent.split(T),t=e.length-1;if(t>0){s.textContent=S?S.emptyScript:"";for(let i=0;i<t;i++)s.append(e[i],M()),G.nextNode(),r.push({type:2,index:++n});s.append(e[t],M())}}}else if(8===s.nodeType)if(s.data===C)r.push({type:2,index:n});else{let e=-1;for(;-1!==(e=s.data.indexOf(T,e+1));)r.push({type:7,index:n}),e+=T.length-1}n++}}static createElement(e,t){const i=R.createElement("template");return i.innerHTML=e,i}}function X(e,t,i=e,s){if(t===W)return t;let n=void 0!==s?i._$Co?.[s]:i._$Cl;const a=D(t)?void 0:t._$litDirective$;return n?.constructor!==a&&(n?._$AO?.(!1),void 0===a?n=void 0:(n=new a(e),n._$AT(e,i,s)),void 0!==s?(i._$Co??=[])[s]=n:i._$Cl=n),void 0!==n&&(t=X(e,n._$AS(e,t.values),n,s)),t}class Q{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:i}=this._$AD,s=(e?.creationScope??R).importNode(t,!0);G.currentNode=s;let n=G.nextNode(),a=0,o=0,r=i[0];for(;void 0!==r;){if(a===r.index){let t;2===r.type?t=new ee(n,n.nextSibling,this,e):1===r.type?t=new r.ctor(n,r.name,r.strings,this,e):6===r.type&&(t=new ae(n,this,e)),this._$AV.push(t),r=i[++o]}a!==r?.index&&(n=G.nextNode(),a++)}return G.currentNode=R,s}p(e){let t=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}}class ee{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,s){this.type=2,this._$AH=Z,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=X(this,e,t),D(e)?e===Z||null==e||""===e?(this._$AH!==Z&&this._$AR(),this._$AH=Z):e!==this._$AH&&e!==W&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>F(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==Z&&D(this._$AH)?this._$AA.nextSibling.data=e:this.T(R.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:i}=e,s="number"==typeof i?this._$AC(e):(void 0===i.el&&(i.el=Y.createElement(J(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(t);else{const e=new Q(s,this),i=e.u(this.options);e.p(t),this.T(i),this._$AH=e}}_$AC(e){let t=V.get(e.strings);return void 0===t&&V.set(e.strings,t=new Y(e)),t}k(e){F(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let i,s=0;for(const n of e)s===t.length?t.push(i=new ee(this.O(M()),this.O(M()),this,this.options)):i=t[s],i._$AI(n),s++;s<t.length&&(this._$AR(i&&i._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=$(e).nextSibling;$(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}}class te{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,s,n){this.type=1,this._$AH=Z,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=n,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=Z}_$AI(e,t=this,i,s){const n=this.strings;let a=!1;if(void 0===n)e=X(this,e,t,0),a=!D(e)||e!==this._$AH&&e!==W,a&&(this._$AH=e);else{const s=e;let o,r;for(e=n[0],o=0;o<n.length-1;o++)r=X(this,s[i+o],t,o),r===W&&(r=this._$AH[o]),a||=!D(r)||r!==this._$AH[o],r===Z?e=Z:e!==Z&&(e+=(r??"")+n[o+1]),this._$AH[o]=r}a&&!s&&this.j(e)}j(e){e===Z?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class ie extends te{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===Z?void 0:e}}class se extends te{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==Z)}}class ne extends te{constructor(e,t,i,s,n){super(e,t,i,s,n),this.type=5}_$AI(e,t=this){if((e=X(this,e,t,0)??Z)===W)return;const i=this._$AH,s=e===Z&&i!==Z||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,n=e!==Z&&(i===Z||s);s&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class ae{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){X(this,e)}}const oe={I:ee},re=x.litHtmlPolyfillSupport;re?.(Y,ee),(x.litHtmlVersions??=[]).push("3.3.3");const le=globalThis;let de=class extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,i)=>{const s=i?.renderBefore??t;let n=s._$litPart$;if(void 0===n){const e=i?.renderBefore??null;s._$litPart$=n=new ee(t.insertBefore(M(),e),e,void 0,i??{})}return n._$AI(e),n})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return W}};de._$litElement$=!0,de.finalized=!0,le.litElementHydrateSupport?.({LitElement:de});const he=le.litElementPolyfillSupport;he?.({LitElement:de}),(le.litElementVersions??=[]).push("4.2.2");const ce=e=>(t,i)=>{void 0!==i?i.addInitializer(()=>{customElements.define(e,t)}):customElements.define(e,t)},pe={attribute:!0,type:String,converter:k,reflect:!1,hasChanged:y},ue=(e=pe,t,i)=>{const{kind:s,metadata:n}=i;let a=globalThis.litPropertyMetadata.get(n);if(void 0===a&&globalThis.litPropertyMetadata.set(n,a=new Map),"setter"===s&&((e=Object.create(e)).wrapped=!0),a.set(i.name,e),"accessor"===s){const{name:s}=i;return{set(i){const n=t.get.call(this);t.set.call(this,i),this.requestUpdate(s,n,e,!0,i)},init(t){return void 0!==t&&this.C(s,void 0,e,t),t}}}if("setter"===s){const{name:s}=i;return function(i){const n=this[s];t.call(this,i),this.requestUpdate(s,n,e,!0,i)}}throw Error("Unsupported decorator location: "+s)};function fe(e){return(t,i)=>"object"==typeof i?ue(e,t,i):((e,t,i)=>{const s=t.hasOwnProperty(i);return t.constructor.createProperty(i,e),s?Object.getOwnPropertyDescriptor(t,i):void 0})(e,t,i)}function ge(e){return fe({...e,state:!0,attribute:!1})}function me(e,t){return(t,i,s)=>((e,t,i)=>(i.configurable=!0,i.enumerable=!0,Reflect.decorate&&"object"!=typeof t&&Object.defineProperty(e,t,i),i))(t,i,{get(){return(t=>t.renderRoot?.querySelector(e)??null)(this)}})}const be=2,ve=e=>(...t)=>({_$litDirective$:e,values:t});let ke=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};const{I:ye}=oe,_e=e=>e,we=()=>document.createComment(""),xe=(e,t,i)=>{const s=e._$AA.parentNode,n=void 0===t?e._$AB:t._$AA;if(void 0===i){const t=s.insertBefore(we(),n),a=s.insertBefore(we(),n);i=new ye(t,a,e,e.options)}else{const t=i._$AB.nextSibling,a=i._$AM,o=a!==e;if(o){let t;i._$AQ?.(e),i._$AM=e,void 0!==i._$AP&&(t=e._$AU)!==a._$AU&&i._$AP(t)}if(t!==n||o){let e=i._$AA;for(;e!==t;){const t=_e(e).nextSibling;_e(s).insertBefore(e,n),e=t}}}return i},$e=(e,t,i=e)=>(e._$AI(t,i),e),Se={},ze=(e,t=Se)=>e._$AH=t,Ae=e=>{e._$AR(),e._$AA.remove()},Te=ve(class extends ke{constructor(){super(...arguments),this.key=Z}render(e,t){return this.key=e,t}update(e,[t,i]){return t!==this.key&&(ze(e),this.key=t),i}});const Ce=new class{constructor(){this.host=null,this.scroller=null,this.hass=null,this.prefix="/eatfresh-neu"}get zone(){return this.hass?.config?.time_zone}scrollY(){return this.scroller?.scrollTop??0}scrollTo(e){this.scroller?.scrollTo(0,e)}lockScroll(e){this.scroller&&(this.scroller.style.overflowY=e?"hidden":"")}toggleMenu(){this.host?.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}leave(e){history.pushState(null,"",e),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}},Ee={menu:K`<path d="M3 7h18M3 12h18M3 17h18"/>`,search:K`<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>`,plus:K`<path d="M12 4.5v15M4.5 12h15"/>`,minus:K`<path d="M4.5 12h15"/>`,x:K`<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>`,check:K`<path d="M4.5 12.5l5 5L19.5 7"/>`,back:K`<path d="M15 4.5 7.5 12l7.5 7.5"/>`,right:K`<path d="M9 4.5l7.5 7.5L9 19.5"/>`,arrow:K`<path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5"/>`,heart:K`<path d="M12 20.5 3.5 12a5 5 0 0 1 0-7 5 5 0 0 1 7 0L12 6.5 13.5 5a5 5 0 0 1 7 0 5 5 0 0 1 0 7z"/>`,home:K`<path d="M4 20.5v-10l8-6.5 8 6.5v10z"/><path d="M10 20.5V14h4v6.5"/>`,calendar:K`<path d="M3.5 5.5h17v15h-17zM3.5 10.5h17M8 3v5M16 3v5"/>`,cards:K`<path d="M3.5 9h17v11.5h-17z"/><path d="M6 9V5h7v4M7.5 13.5h9M7.5 17h5"/>`,basket:K`<path d="M3.5 9.5h17l-2 11h-13z"/><path d="M8.5 9.5 11 3.5M15.5 9.5 13 3.5"/>`,more:K`<path d="M4 10.5h3v3H4zM10.5 10.5h3v3h-3zM17 10.5h3v3h-3z" fill="currentColor" stroke="none"/>`,note:K`<path d="M4.5 19.5l1-4.5L16 4.5l3.5 3.5L9 18.5z"/><path d="M13.5 7l3.5 3.5"/>`,trash:K`<path d="M4 7h16M9.5 7V4h5v3M6 7l1 13.5h10L18 7"/>`,move:K`<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>`,refresh:K`<path d="M20 4.5V10h-5.5M4 19.5V14h5.5"/><path d="M5 10a7.5 7.5 0 0 1 12.5-3l2.5 3M19 14a7.5 7.5 0 0 1-12.5 3L4 14"/>`,external:K`<path d="M13.5 4.5h6v6M19.5 4.5 10.5 13.5M17.5 14v5.5h-13v-13H10"/>`,link:K`<path d="M10.5 13.5l3-3"/><path d="M9 10.5 6 13.5a3.2 3.2 0 0 0 4.5 4.5l3-3M15 13.5l3-3A3.2 3.2 0 0 0 13.5 6l-3 3"/>`,tag:K`<path d="M3.5 3.5h8l9 9-8 8-9-9z"/><path d="M7.5 6.5h2v2h-2z" fill="currentColor"/>`,up:K`<path d="M4.5 15 12 7.5l7.5 7.5"/>`,down:K`<path d="M4.5 9l7.5 7.5L19.5 9"/>`,photo:K`<path d="M3.5 5.5h17v13h-17z"/><path d="M3.5 16l5-5 4 4 3-3 5 5"/><path d="M15 8h2.5v2.5H15z" fill="currentColor" stroke="none"/>`,hide:K`<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><path d="M9 12a3 3 0 0 0 6 0 3 3 0 0 0-6 0M4.5 19.5l15-15"/>`},Re=(e,t="")=>H`<svg class="ic ${t}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${Ee[e]}</svg>`,Me=o`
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
`,De=o`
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
`,Fe=o`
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
`,Ne={de:{app_name:"EatFresh",nav_label:"Bereiche",nav_start:"Start",nav_week:"Woche",nav_recipes:"Rezepte",nav_shopping:"Einkauf",menu:"Menü",close:"Schließen",back:"Zurück",undo:"Rückgängig",retry:"Nochmal",cancel:"Abbrechen",save:"Speichern",saving:"Speichert …",loading:"Lädt …",today:"Heute",today_lc:"heute",tomorrow_lc:"morgen",cookbook:"Kochbuch",minutes:"{n} Min.",hours:"{h} Std.",hours_minutes:"{h} Std. {m} Min.",servings_one:"{n} Portion",servings_other:"{n} Portionen",servings_label:"Portionen",servings_less:"Eine Portion weniger",servings_more:"Eine Portion mehr",servings_unit:"Port.",err_store:"Rezepte und Wochenplan sind gerade nicht erreichbar.",err_auth:"EatFresh ist abgemeldet. Melde es in den Einstellungen von Home Assistant neu an.",err_source:"Die Rezeptseite antwortet gerade nicht.",err_blocked:"Die Rezeptseite lässt gerade keine Abrufe zu. Versuch es später noch einmal.",err_not_found:"Das gibt es nicht mehr.",err_offline:"Home Assistant ist gerade nicht erreichbar.",err_old_core:"Dafür muss Home Assistant einmal neu starten.",err_not_loaded:"EatFresh ist in Home Assistant noch nicht bereit.",err_unknown:"Das hat gerade nicht geklappt.",err_already_planned:"Das Gericht steht an dem Tag schon im Plan.",err_unscheduled_entry:"Dieses Gericht steht auch ohne Tag im Plan. Gib ihm dort erst einen Tag.",err_plan_entry_lost:"Der Eintrag ging dabei verloren. Plane das Gericht bitte neu ein.",start_word:"Heute",start_week:"Diese Woche",start_planned:"{n} von 7 geplant",start_failed:"Der Wochenplan ließ sich nicht laden.",day_is:"{day}: {what}",day_free:"{day}: frei. Gericht wählen",open_lc:"offen",today_none:"Heute ist noch nichts geplant.",pick_dish:"Gericht wählen",today_note:"Notiz für heute",pick_anyway:"Doch ein Gericht wählen",note_change:"Notiz ändern",cook_now:"Jetzt kochen",recipe_view:"Rezept ansehen",today_more_one:"Heute steht noch {n} weiteres Gericht im Plan.",today_more_other:"Heute stehen noch {n} weitere Gerichte im Plan.",list_open_one:"{n} Ding auf der Einkaufsliste",list_open_other:"{n} Dinge auf der Einkaufsliste",list_empty:"Die Einkaufsliste ist leer",list_plain:"Zur Einkaufsliste",list_missing_one:"Zutaten für {n} Gericht fehlen noch",list_missing_other:"Zutaten für {n} Gerichte fehlen noch",list_put:"Auf die Liste setzen",ideas_title:"Ideen fürs Abendessen",ideas_more:"Andere Ideen zeigen",ideas_empty:"Gerade gibt es keine Ideen. Schau später noch einmal vorbei.",ideas_failed:"Die Ideen ließen sich gerade nicht laden.",ideas_sites_down:"Neue Rezepte sind gerade nicht erreichbar. Du siehst nur Ideen aus deinem Kochbuch.",week_word:"Woche",week_choose:"Woche wählen",week_last:"Letzte",week_this:"Diese Woche",week_next:"Nächste",week_from:"ab {date}",week_count:"{n} von 7",week_days_planned:"{n} von 7 Tagen geplant",week_missing_one:"Zutaten für {n} Gericht fehlen noch auf der Einkaufsliste",week_missing_other:"Zutaten für {n} Gerichte fehlen noch auf der Einkaufsliste",week_listed:"Die Zutaten stehen auf der Einkaufsliste",week_before:"Woche davor",week_after:"Woche danach",week_failed:"Diese Woche ließ sich nicht laden.",to_list:"Zutaten auf die Einkaufsliste",dish_for:"Gericht für {day} wählen",note_for:"Notiz für {day}",note_word:"Notiz",note_edit:"Notiz ändern: {note}",entry_more:"Mehr zu {title}",loose_title:"Ohne Tag",loose_day:"Tag wählen",loose_day_for:"Tag für {title} wählen",loose_remove:"{title} aus dem Plan nehmen",loose_removed:"Aus dem Plan genommen",moved:"Verschoben auf {day}",move_failed:"Das Verschieben hat nicht geklappt.",move_lost:"Achtung: Der Eintrag ging beim Verschieben verloren. Er steht an keinem Tag mehr im Plan.",move_gone:"Das Gericht steht an dem Tag nicht mehr im Plan.",plan_again:"Neu einplanen",listed_one:"Zutaten für {n} Gericht stehen auf der Einkaufsliste",listed_other:"Zutaten für {n} Gerichte stehen auf der Einkaufsliste",listed_part_named:"Zutaten für {done} von {total} Gerichten stehen auf der Einkaufsliste. „{name}“ fehlt noch.",listed_part_one:"Zutaten für {done} von {total} Gerichten stehen auf der Einkaufsliste. {n} Gericht fehlt noch.",listed_part_other:"Zutaten für {done} von {total} Gerichten stehen auf der Einkaufsliste. {n} Gerichte fehlen noch.",listed_failed:"Die Zutaten ließen sich nicht auf die Einkaufsliste setzen.",recipe_gone:"Dieses Rezept gibt es nicht mehr.",recipe_failed:"Das Rezept ließ sich nicht laden.",to_start:"Zum Start",heart_on:"Im Kochbuch merken",heart_off:"Aus dem Kochbuch nehmen",heart_on_named:"{title} im Kochbuch merken",heart_off_named:"{title} aus dem Kochbuch nehmen",saved:"Im Kochbuch gemerkt",unsaved:"Aus dem Kochbuch genommen",save_failed:"Das Merken hat nicht geklappt.",unsave_failed:"Das Herausnehmen hat nicht geklappt.",planned_for:"Geplant für {day}",count_ingredients_one:"{n} Zutat",count_ingredients_other:"{n} Zutaten",count_steps_one:"{n} Schritt",count_steps_other:"{n} Schritte",from_cookbook:"Aus deinem Kochbuch",from_site:"Von {site}",to_source:"Zur Quelle: {site}",ingredients:"Zutaten",method:"Zubereitung",for_servings_one:"für {n} Portion",for_servings_other:"für {n} Portionen",in_recipe_one:"Im Rezept: {n} Portion",in_recipe_other:"Im Rezept: {n} Portionen",calculated:"gerechnet {n}",plan:"Einplanen",plan_named:"{title} einplanen",cook:"Kochen",listing:"Wird übertragen …",items_listed_one:"{n} Zutat steht auf der Einkaufsliste",items_listed_other:"{n} Zutaten stehen auf der Einkaufsliste",items_listed_none:"Es gab nichts Neues für die Einkaufsliste",kept_too:"Das Rezept ist jetzt im Kochbuch.",on_list_for:"Für {day} stehen die Zutaten schon auf der Einkaufsliste.",missing_one:"{n} Zutat fehlt in diesem Rezept. EatFresh hat sie sich gemerkt.",missing_other:"{n} Zutaten fehlen in diesem Rezept. EatFresh hat sie sich gemerkt.",missing_mark:"fehlt",missing_restore:"Wiederherstellen",missing_forget:"Vergessen",missing_ask:"Die gemerkten Zutaten vergessen? Das lässt sich nicht zurücknehmen.",missing_yes:"Ja, vergessen",missing_restored:"Die Zutaten stehen wieder im Rezept",missing_restored_part:"Nicht alle Zutaten ließen sich wiederherstellen.",missing_forgotten:"Die Zutaten sind vergessen",missing_restore_failed:"Das Wiederherstellen hat nicht geklappt.",missing_forget_failed:"Das Vergessen hat nicht geklappt.",servings_failed:"Die Mengen ließen sich nicht umrechnen.",cook_end:"Kochen beenden",cook_progress:"Fortschritt",cook_step:"Schritt {n} von {total}",cook_of:"von {total}",cook_ready:"Alles da?",cook_for_one:"Zutaten für {n} Portion",cook_for_other:"Zutaten für {n} Portionen",cook_go:"Los geht’s",cook_next:"Weiter",cook_done:"Fertig",cook_enjoy:"Guten Appetit!",cook_no_steps:"Zu diesem Rezept gibt es keine Schritte.",pick_sub:"Was gibt es?",search:"Suchen",search_label:"Gericht suchen",search_clear:"Suche leeren",pick_ideas:"Ideen",pick_in_cookbook:"Im Kochbuch",pick_web:"Neu im Netz",pick_web_none:"Dazu gibt es im Netz gerade nichts. Versuch es mit einer Zutat, zum Beispiel „Linsen“.",pick_web_failed:"Die Suche im Netz hat gerade nicht geklappt.",pick_no_sites:"Für die Suche im Netz ist keine Rezeptseite eingeschaltet.",pick_cookbook_empty:"Dein Kochbuch ist noch leer. Suche oben nach einem Gericht.",pick_cookbook_failed:"Das Kochbuch ließ sich nicht laden.",pick_none:"Im Kochbuch passt nichts dazu.",pick_more:"Weitere zeigen",planned:"Für {day} eingeplant",planned_kept:"Für {day} eingeplant und gemerkt",plan_failed:"Das Einplanen hat nicht geklappt.",plan_title:"Einplanen",move_title:"Verschieben",next_week:"Nächste Woche",here_now:"steht hier",planned_lc:"schon geplant",free_lc:"frei",other_date:"Anderes Datum",date_label:"Datum",move_go:"Verschieben",date_invalid:"Bitte wähle ein gültiges Datum.",date_same:"An diesem Tag steht das Gericht schon. Wähle einen anderen Tag.",entry_move:"Auf anderen Tag verschieben",entry_note:"Notiz für diesen Tag",entry_more_dish:"Noch ein Gericht für diesen Tag",entry_remove:"Aus der Woche nehmen",removed:"Aus der Woche genommen",remove_failed:"Das Herausnehmen hat nicht geklappt.",entry_servings_failed:"Die Portionen ließen sich nicht ändern.",entry_servings_listed:"Die Einkaufsliste ändert sich dadurch nicht.",note_placeholder:"Zum Beispiel: Auswärts essen",note_count:"{n} von {max}",note_delete:"Notiz löschen",note_saved:"Notiz gespeichert",note_deleted:"Notiz gelöscht",note_failed:"Die Notiz wurde nicht gespeichert.",recipes_word:"Rezepte",recipes_view:"Ansicht",tab_search:"Suche",tab_discover:"Entdecken",recipe_add:"Rezept hinzufügen",recipe_add_short:"Rezept",recipes_search:"Suchen im Kochbuch und im Netz",recipes_search_label:"Rezepte suchen",searching:"Suche läuft",cravings:"Worauf hast du Lust?",cravings_empty:"Sobald Rezepte im Kochbuch Kategorien haben, stehen sie hier.",count_recipes_one:"{n} Rezept",count_recipes_other:"{n} Rezepte",cookbook_count_one:"Kochbuch, {n} Rezept",cookbook_count_other:"Kochbuch, {n} Rezepte",all_recipes:"Alle Rezepte",shelf_all:"Alle",shelf_hidden:"Ausgeblendet",shelves_label:"Kochbuch nach Kategorie",cookbook_empty:"Dein Kochbuch ist noch leer. Das Herz an einem Rezept merkt es hier.",hidden_hint:"Ausgeblendete Rezepte stehen nicht in Ideen, Suche und Kochbuch. Das Herz holt eines zurück.",category_empty:"In dieser Kategorie steht gerade kein Rezept.",web_short:"Ab drei Buchstaben sucht EatFresh auch im Netz.",site_down_one:"{sites} antwortet gerade nicht",site_down_other:"{sites} antworten gerade nicht",site_blocked_one:"{sites} lässt gerade keine Abrufe zu",site_blocked_other:"{sites} lassen gerade keine Abrufe zu",and_word:"und",saved_tags:"Im Kochbuch gemerkt. Kategorien: {tags}.",saved_no_tags:"Im Kochbuch gemerkt. Noch ohne Kategorie.",link_placeholder:"Link zum Rezept einfügen",link_go:"Rezept holen",link_busy:"Rezept wird gelesen …",link_hint:"Von einer beliebigen Rezeptseite. EatFresh liest das Rezept und merkt es im Kochbuch.",link_empty:"Hier fehlt noch der Link. Kopiere die Adresse der Rezeptseite und füge sie ein.",link_invalid:"Das ist kein Link. Die Adresse einer Rezeptseite beginnt mit https://.",link_no_recipe:"Auf dieser Seite hat EatFresh kein Rezept gefunden.",link_keep_failed:"Das Rezept ließ sich nicht im Kochbuch speichern.",link_saved:"Im Kochbuch gespeichert. Kategorien: {tags}.",link_saved_none:"Im Kochbuch gespeichert. Noch ohne Kategorie.",link_known:"Das Rezept stand schon im Kochbuch.",link_undone:"Rückgängig gemacht. Das Rezept ist ausgeblendet.",link_undo_failed:"Das Rückgängigmachen hat nicht geklappt.",tags_title:"Kategorien",tags_own:"Eigene Kategorie",tags_own_placeholder:"Zum Beispiel: Grillen",tags_add:"Kategorie hinzufügen",tags_none:"Noch gibt es keine Kategorie. Lege unten eine eigene an.",tags_saved:"Kategorien gespeichert",tags_failed:"Die Kategorien wurden nicht gespeichert.",tags_too_many:"Ein Rezept hat höchstens {max} Kategorien.",tags_too_long:"Eine Kategorie hat höchstens {max} Zeichen.",tags_load_failed:"Die Kategorien ließen sich nicht laden.",recipe_more:"Mehr zum Rezept",menu_tags:"Kategorien ändern",menu_hide:"Ausblenden",menu_unhide:"Wieder ins Kochbuch",hidden_done:"Ausgeblendet. Es steht jetzt im Kochbuch unter „Ausgeblendet“.",hide_failed:"Das Ausblenden hat nicht geklappt.",link_sec:"Link einfügen",write_own:"Selbst schreiben",write_own_hint:"Titel, Zutaten und Schritte eintippen",menu_edit:"Ändern",edit_title:"Rezept ändern",new_title:"Neues Rezept",form_label:"Rezept",f_title:"Titel",f_intro:"Kurztext",f_intro_hint:"Ein, zwei Sätze zum Gericht. Das Feld kann leer bleiben.",f_time:"Zeit in Minuten",f_servings:"Für wie viele Portionen ist das Rezept?",f_servings_hint:"Die Zahl rechnet nichts um. Die Mengen bleiben, wie sie hier stehen.",col_amount:"Menge",col_name:"Zutat",ing_amount:"Menge der Zutat {n}",ing_name:"Zutat {n}",ing_amount_example:"200 g",ing_name_example:"Mehl",ing_add:"Zutat hinzufügen",ing_remove:"Zutat {n} herausnehmen",ing_remove_named:"{name} herausnehmen",ing_removed:"Zutat herausgenommen",ing_gone_mark:"Fehlt im Rezept",ing_gone_one:"{n} Zutat fehlt im Rezept, EatFresh hat sie sich gemerkt. Bleibt sie hier stehen, kommt sie beim Speichern zurück.",ing_gone_other:"{n} Zutaten fehlen im Rezept, EatFresh hat sie sich gemerkt. Bleiben sie hier stehen, kommen sie beim Speichern zurück.",step_label:"Schritt {n}",step_up:"Schritt {n} nach oben",step_down:"Schritt {n} nach unten",step_remove:"Schritt {n} herausnehmen",step_add:"Schritt hinzufügen",step_removed:"Schritt herausgenommen",step_moved:"Der Schritt steht jetzt an Stelle {n}.",photo_label:"Foto",photo_add:"Foto hinzufügen",photo_add_hint:"Mit der Kamera oder aus deinen Fotos",photo_change:"Anderes Foto",photo_remove:"Foto entfernen",photo_busy:"Das Foto wird vorbereitet …",photo_shown:"Foto des Rezepts",photo_bad:"Dieses Foto geht nicht. Nimm ein anderes.",photo_big:"Das Foto ist zu groß. Nimm ein anderes.",photo_slow:"Das Foto kam nicht ganz an. Versuch es noch einmal.",photo_failed:"Das Foto ließ sich nicht hochladen. Versuch es noch einmal.",photo_expired:"Das Foto lag zu lange bereit. Wähle es noch einmal.",photo_auth:"Deine Anmeldung bei Home Assistant ist abgelaufen. Lade die Seite neu und melde dich wieder an.",e_title_empty:"Das Rezept braucht einen Titel.",e_title_long:"Der Titel hat höchstens {max} Zeichen.",e_intro_long:"Der Kurztext hat höchstens {max} Zeichen.",e_time:"Die Zeit ist eine ganze Zahl von 0 bis {max}. Das Feld kann auch leer bleiben.",e_servings:"Die Portionen sind eine ganze Zahl von 1 bis {max}. Das Feld kann auch leer bleiben.",e_ing_name:"Hier fehlt der Name der Zutat.",e_ing_name_long:"Der Name einer Zutat hat höchstens {max} Zeichen.",e_ing_amount_long:"Die Menge hat höchstens {max} Zeichen.",e_ing_dup:"Diese Zutat steht schon weiter oben. Jede Zutat steht nur einmal im Rezept.",e_ing_bad:"Diese Zutat passt so nicht. Sieh sie dir noch einmal an.",e_ing_many:"Ein Rezept hat höchstens {max} Zutaten.",e_step_long:"Ein Schritt hat höchstens {max} Zeichen. Teile ihn in zwei Schritte.",e_steps_many:"Ein Rezept hat höchstens {max} Schritte.",e_several:"{n} Stellen brauchen noch etwas. Die erste: {first}",edit_saved:"Gespeichert",edit_saved_no_photo:"Gespeichert. Nur das Foto ließ sich nicht speichern.",edit_failed:"Das Speichern hat nicht geklappt.",edit_undone:"Rückgängig gemacht",edit_undone_no_photo:"Rückgängig gemacht. Nur das alte Foto ließ sich nicht zurückholen.",undo_expired:"Rückgängig geht nicht mehr.",undo_changed:"Das Rezept wurde inzwischen woanders geändert. Rückgängig geht nicht mehr.",new_saved:"Im Kochbuch gespeichert",new_saved_no_photo:"Im Kochbuch gespeichert. Nur das Foto ließ sich nicht speichern.",changed_ask:"Das Rezept wurde inzwischen woanders geändert, deine Eingaben stehen noch hier.",changed_save:"Trotzdem speichern",changed_reload:"Neu laden",to_recipes:"Zu den Rezepten",leave_title:"Änderungen verwerfen?",leave_sub:"Was du eingetippt hast, geht dabei verloren.",leave_stay:"Weiter bearbeiten",leave_go:"Verwerfen",draft_ask:"Du hast hier zuletzt etwas eingetippt, das noch nicht gespeichert ist.",draft_photo:"Das Foto musst du danach neu wählen.",draft_photo_again:"Wähle das Foto neu, es war nicht mehr da.",draft_restore:"Wiederherstellen",draft_discard:"Verwerfen",draft_restored:"Deine Eingaben sind wieder da.",new_known_edit:"Das Rezept war schon angelegt. Deine letzten Änderungen sind noch nicht gespeichert."},en:{app_name:"EatFresh",nav_label:"Sections",nav_start:"Home",nav_week:"Week",nav_recipes:"Recipes",nav_shopping:"Shopping",menu:"Menu",close:"Close",back:"Back",undo:"Undo",retry:"Try again",cancel:"Cancel",save:"Save",saving:"Saving …",loading:"Loading …",today:"Today",today_lc:"today",tomorrow_lc:"tomorrow",cookbook:"Cookbook",minutes:"{n} min",hours:"{h} h",hours_minutes:"{h} h {m} min",servings_one:"{n} serving",servings_other:"{n} servings",servings_label:"Servings",servings_less:"One serving less",servings_more:"One serving more",servings_unit:"serv.",err_store:"Recipes and week plan cannot be reached right now.",err_auth:"EatFresh is signed out. Sign it in again in the settings of Home Assistant.",err_source:"The recipe site does not answer right now.",err_blocked:"The recipe site allows no requests right now. Try again later.",err_not_found:"This no longer exists.",err_offline:"Home Assistant cannot be reached right now.",err_old_core:"Home Assistant has to restart once for this.",err_not_loaded:"EatFresh is not ready in Home Assistant yet.",err_unknown:"That did not work just now.",err_already_planned:"The dish is already planned for that day.",err_unscheduled_entry:"This dish is also in the plan without a day. Give it a day there first.",err_plan_entry_lost:"The entry got lost on the way. Please plan the dish again.",start_word:"Today",start_week:"This week",start_planned:"{n} of 7 planned",start_failed:"The week plan could not be loaded.",day_is:"{day}: {what}",day_free:"{day}: free. Choose a dish",open_lc:"open",today_none:"Nothing is planned for today yet.",pick_dish:"Choose a dish",today_note:"Note for today",pick_anyway:"Choose a dish after all",note_change:"Change note",cook_now:"Cook now",recipe_view:"View recipe",today_more_one:"{n} more dish is planned for today.",today_more_other:"{n} more dishes are planned for today.",list_open_one:"{n} thing on the shopping list",list_open_other:"{n} things on the shopping list",list_empty:"The shopping list is empty",list_plain:"To the shopping list",list_missing_one:"Ingredients for {n} dish are still missing",list_missing_other:"Ingredients for {n} dishes are still missing",list_put:"Put on the list",ideas_title:"Dinner ideas",ideas_more:"Show other ideas",ideas_empty:"There are no ideas right now. Look in again later.",ideas_failed:"The ideas could not be loaded just now.",ideas_sites_down:"New recipes cannot be reached right now. You only see ideas from your cookbook.",week_word:"Week",week_choose:"Choose a week",week_last:"Last",week_this:"This week",week_next:"Next",week_from:"from {date}",week_count:"{n} of 7",week_days_planned:"{n} of 7 days planned",week_missing_one:"Ingredients for {n} dish are still missing on the shopping list",week_missing_other:"Ingredients for {n} dishes are still missing on the shopping list",week_listed:"The ingredients are on the shopping list",week_before:"Week before",week_after:"Week after",week_failed:"This week could not be loaded.",to_list:"Ingredients to the shopping list",dish_for:"Choose a dish for {day}",note_for:"Note for {day}",note_word:"Note",note_edit:"Change note: {note}",entry_more:"More about {title}",loose_title:"No day",loose_day:"Choose a day",loose_day_for:"Choose a day for {title}",loose_remove:"Take {title} out of the plan",loose_removed:"Taken out of the plan",moved:"Moved to {day}",move_failed:"Moving did not work.",move_lost:"Careful: the entry got lost while moving. It is on no day of the plan any more.",move_gone:"The dish is no longer planned for that day.",plan_again:"Plan again",listed_one:"Ingredients for {n} dish are on the shopping list",listed_other:"Ingredients for {n} dishes are on the shopping list",listed_part_named:"Ingredients for {done} of {total} dishes are on the shopping list. “{name}” is still missing.",listed_part_one:"Ingredients for {done} of {total} dishes are on the shopping list. {n} dish is still missing.",listed_part_other:"Ingredients for {done} of {total} dishes are on the shopping list. {n} dishes are still missing.",listed_failed:"The ingredients could not be put on the shopping list.",recipe_gone:"This recipe no longer exists.",recipe_failed:"The recipe could not be loaded.",to_start:"To the start",heart_on:"Keep in the cookbook",heart_off:"Take out of the cookbook",heart_on_named:"Keep {title} in the cookbook",heart_off_named:"Take {title} out of the cookbook",saved:"Kept in the cookbook",unsaved:"Taken out of the cookbook",save_failed:"Keeping did not work.",unsave_failed:"Taking out did not work.",planned_for:"Planned for {day}",count_ingredients_one:"{n} ingredient",count_ingredients_other:"{n} ingredients",count_steps_one:"{n} step",count_steps_other:"{n} steps",from_cookbook:"From your cookbook",from_site:"From {site}",to_source:"To the source: {site}",ingredients:"Ingredients",method:"Method",for_servings_one:"for {n} serving",for_servings_other:"for {n} servings",in_recipe_one:"In the recipe: {n} serving",in_recipe_other:"In the recipe: {n} servings",calculated:"calculated {n}",plan:"Plan",plan_named:"Plan {title}",cook:"Cook",listing:"Sending …",items_listed_one:"{n} ingredient is on the shopping list",items_listed_other:"{n} ingredients are on the shopping list",items_listed_none:"There was nothing new for the shopping list",kept_too:"The recipe is in the cookbook now.",on_list_for:"For {day} the ingredients are on the shopping list already.",missing_one:"{n} ingredient is missing in this recipe. EatFresh remembered it.",missing_other:"{n} ingredients are missing in this recipe. EatFresh remembered them.",missing_mark:"missing",missing_restore:"Restore",missing_forget:"Forget",missing_ask:"Forget the remembered ingredients? This cannot be taken back.",missing_yes:"Yes, forget",missing_restored:"The ingredients are back in the recipe",missing_restored_part:"Not all ingredients could be restored.",missing_forgotten:"The ingredients are forgotten",missing_restore_failed:"Restoring did not work.",missing_forget_failed:"Forgetting did not work.",servings_failed:"The amounts could not be calculated.",cook_end:"Stop cooking",cook_progress:"Progress",cook_step:"Step {n} of {total}",cook_of:"of {total}",cook_ready:"Everything there?",cook_for_one:"Ingredients for {n} serving",cook_for_other:"Ingredients for {n} servings",cook_go:"Let’s go",cook_next:"Next",cook_done:"Done",cook_enjoy:"Enjoy your meal!",cook_no_steps:"This recipe has no steps.",pick_sub:"What is for dinner?",search:"Search",search_label:"Search for a dish",search_clear:"Clear search",pick_ideas:"Ideas",pick_in_cookbook:"In the cookbook",pick_web:"New on the web",pick_web_none:"The web has nothing for this right now. Try an ingredient, for example “lentils”.",pick_web_failed:"The search on the web did not work just now.",pick_no_sites:"No recipe site is switched on for the search on the web.",pick_cookbook_empty:"Your cookbook is still empty. Search for a dish above.",pick_cookbook_failed:"The cookbook could not be loaded.",pick_none:"Nothing in the cookbook fits.",pick_more:"Show more",planned:"Planned for {day}",planned_kept:"Planned for {day} and kept",plan_failed:"Planning did not work.",plan_title:"Plan",move_title:"Move",next_week:"Next week",here_now:"is here",planned_lc:"already planned",free_lc:"free",other_date:"Another date",date_label:"Date",move_go:"Move",date_invalid:"Please choose a valid date.",date_same:"The dish is on that day already. Choose another day.",entry_move:"Move to another day",entry_note:"Note for this day",entry_more_dish:"One more dish for this day",entry_remove:"Take out of the week",removed:"Taken out of the week",remove_failed:"Taking out did not work.",entry_servings_failed:"The servings could not be changed.",entry_servings_listed:"This does not change the shopping list.",note_placeholder:"For example: eating out",note_count:"{n} of {max}",note_delete:"Delete note",note_saved:"Note saved",note_deleted:"Note deleted",note_failed:"The note was not saved.",recipes_word:"Recipes",recipes_view:"View",tab_search:"Search",tab_discover:"Discover",recipe_add:"Add a recipe",recipe_add_short:"Recipe",recipes_search:"Search the cookbook and the web",recipes_search_label:"Search recipes",searching:"Searching",cravings:"What do you feel like?",cravings_empty:"Once recipes in the cookbook have categories, they stand here.",count_recipes_one:"{n} recipe",count_recipes_other:"{n} recipes",cookbook_count_one:"Cookbook, {n} recipe",cookbook_count_other:"Cookbook, {n} recipes",all_recipes:"All recipes",shelf_all:"All",shelf_hidden:"Hidden",shelves_label:"Cookbook by category",cookbook_empty:"Your cookbook is still empty. The heart on a recipe keeps it here.",hidden_hint:"Hidden recipes are not in ideas, search and cookbook. The heart brings one back.",category_empty:"There is no recipe in this category right now.",web_short:"From three letters on, EatFresh searches the web too.",site_down_one:"{sites} does not answer right now",site_down_other:"{sites} do not answer right now",site_blocked_one:"{sites} allows no requests right now",site_blocked_other:"{sites} allow no requests right now",and_word:"and",saved_tags:"Kept in the cookbook. Categories: {tags}.",saved_no_tags:"Kept in the cookbook. No category yet.",link_placeholder:"Paste the link to the recipe",link_go:"Get the recipe",link_busy:"Reading the recipe …",link_hint:"From any recipe site. EatFresh reads the recipe and keeps it in the cookbook.",link_empty:"The link is still missing. Copy the address of the recipe page and paste it here.",link_invalid:"That is not a link. The address of a recipe page starts with https://.",link_no_recipe:"EatFresh found no recipe on this page.",link_keep_failed:"The recipe could not be saved in the cookbook.",link_saved:"Saved in the cookbook. Categories: {tags}.",link_saved_none:"Saved in the cookbook. No category yet.",link_known:"The recipe was in the cookbook already.",link_undone:"Undone. The recipe is hidden.",link_undo_failed:"Undoing did not work.",tags_title:"Categories",tags_own:"Own category",tags_own_placeholder:"For example: barbecue",tags_add:"Add category",tags_none:"There is no category yet. Add one of your own below.",tags_saved:"Categories saved",tags_failed:"The categories were not saved.",tags_too_many:"A recipe has at most {max} categories.",tags_too_long:"A category has at most {max} characters.",tags_load_failed:"The categories could not be loaded.",recipe_more:"More about the recipe",menu_tags:"Change categories",menu_hide:"Hide",menu_unhide:"Back into the cookbook",hidden_done:"Hidden. It is now in the cookbook under “Hidden”.",hide_failed:"Hiding did not work.",link_sec:"Paste a link",write_own:"Write it yourself",write_own_hint:"Type the title, ingredients and steps",menu_edit:"Change",edit_title:"Change recipe",new_title:"New recipe",form_label:"Recipe",f_title:"Title",f_intro:"Short text",f_intro_hint:"A sentence or two about the dish. The field can stay empty.",f_time:"Time in minutes",f_servings:"How many servings is the recipe for?",f_servings_hint:"The number calculates nothing. The amounts stay as they are written here.",col_amount:"Amount",col_name:"Ingredient",ing_amount:"Amount of ingredient {n}",ing_name:"Ingredient {n}",ing_amount_example:"200 g",ing_name_example:"Flour",ing_add:"Add ingredient",ing_remove:"Take out ingredient {n}",ing_remove_named:"Take out {name}",ing_removed:"Ingredient taken out",ing_gone_mark:"Missing in the recipe",ing_gone_one:"{n} ingredient is missing in the recipe, EatFresh remembered it. If it stays here, saving puts it back.",ing_gone_other:"{n} ingredients are missing in the recipe, EatFresh remembered them. If they stay here, saving puts them back.",step_label:"Step {n}",step_up:"Move step {n} up",step_down:"Move step {n} down",step_remove:"Take out step {n}",step_add:"Add step",step_removed:"Step taken out",step_moved:"The step is now number {n}.",photo_label:"Photo",photo_add:"Add a photo",photo_add_hint:"With the camera or from your photos",photo_change:"Another photo",photo_remove:"Remove photo",photo_busy:"Preparing the photo …",photo_shown:"Photo of the recipe",photo_bad:"This photo does not work. Take another one.",photo_big:"The photo is too large. Take another one.",photo_slow:"The photo did not arrive completely. Try again.",photo_failed:"The photo could not be uploaded. Try again.",photo_expired:"The photo waited too long. Choose it again.",photo_auth:"Your sign-in to Home Assistant has expired. Reload the page and sign in again.",e_title_empty:"The recipe needs a title.",e_title_long:"The title has at most {max} characters.",e_intro_long:"The short text has at most {max} characters.",e_time:"The time is a whole number from 0 to {max}. The field can also stay empty.",e_servings:"The servings are a whole number from 1 to {max}. The field can also stay empty.",e_ing_name:"The name of the ingredient is missing here.",e_ing_name_long:"The name of an ingredient has at most {max} characters.",e_ing_amount_long:"The amount has at most {max} characters.",e_ing_dup:"This ingredient is already further up. Each ingredient is in the recipe only once.",e_ing_bad:"This ingredient does not fit like this. Have another look at it.",e_ing_many:"A recipe has at most {max} ingredients.",e_step_long:"A step has at most {max} characters. Split it into two steps.",e_steps_many:"A recipe has at most {max} steps.",e_several:"{n} places still need something. The first: {first}",edit_saved:"Saved",edit_saved_no_photo:"Saved. Only the photo could not be saved.",edit_failed:"Saving did not work.",edit_undone:"Undone",edit_undone_no_photo:"Undone. Only the old photo could not be brought back.",undo_expired:"Undo is no longer possible.",undo_changed:"The recipe was changed elsewhere in the meantime. Undo is no longer possible.",new_saved:"Saved in the cookbook",new_saved_no_photo:"Saved in the cookbook. Only the photo could not be saved.",changed_ask:"The recipe was changed elsewhere in the meantime, your input is still here.",changed_save:"Save anyway",changed_reload:"Reload",to_recipes:"To the recipes",leave_title:"Discard the changes?",leave_sub:"What you typed will be lost.",leave_stay:"Keep editing",leave_go:"Discard",draft_ask:"You typed something here last time that is not saved yet.",draft_photo:"You will have to choose the photo again.",draft_photo_again:"Choose the photo again, it was not kept.",draft_restore:"Restore",draft_discard:"Discard",draft_restored:"Your input is back.",new_known_edit:"The recipe had been created already. Your last changes are not saved yet."}};let qe="de",Pe="de",Ue=new Intl.PluralRules("de");const Le=()=>Pe;const Ie=(e,t)=>t?e.replace(/\{(\w+)\}/g,(e,i)=>i in t?String(t[i]):e):e;function Oe(e,t){return Ie(Ne[qe][e],t)}function Be(e,t,i){const s="one"===Ue.select(t)?"one":"other";return Ie(Ne[qe][`${e}_${s}`],{n:t,...i})}let je=class extends de{constructor(){super(...arguments),this.heading="",this.sub="",this.wide=!1,this.edge="",this.onKey=e=>{"Escape"===e.key&&this.dlg.open&&(e.preventDefault(),this.dlg.close())}}static{this.styles=[Me,De,o`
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
    `]}firstUpdated(){this.dlg.show(),this.dlg.focus(),this.addEventListener("keydown",this.onKey),Ce.lockScroll(!0)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("keydown",this.onKey),Ce.lockScroll(!1)}closed(){Ce.lockScroll(!1),this.dispatchEvent(new CustomEvent("closed"))}render(){return H`<div class="scrim" @click=${()=>this.dlg.close()}></div>
      <dialog aria-label=${this.heading} aria-modal="true" tabindex="-1" @close=${this.closed}>
        <header>
          <div class="titles">
            <h2>${this.heading}</h2>
            ${this.sub?H`<p class="sub">${this.sub}</p>`:Z}
          </div>
          <button class="icon-btn" aria-label=${Oe("close")} @click=${()=>this.dlg.close()}>${Re("x")}</button>
        </header>
        <div class="body"><slot></slot></div>
      </dialog>`}};e([fe()],je.prototype,"heading",void 0),e([fe()],je.prototype,"sub",void 0),e([fe({type:Boolean,reflect:!0})],je.prototype,"wide",void 0),e([fe({reflect:!0})],je.prototype,"edge",void 0),e([me("dialog")],je.prototype,"dlg",void 0),je=e([ce("efa-sheet")],je);const He={kitchenowl_error:"err_store",kitchenowl_auth:"err_auth",source_error:"err_source",source_blocked:"err_blocked",not_found:"err_not_found",already_planned:"err_already_planned",unscheduled_entry:"err_unscheduled_entry",plan_entry_lost:"err_plan_entry_lost",not_loaded:"err_not_loaded",unknown_command:"err_old_core",offline:"err_offline"},Ke=new Set(["already_planned","unscheduled_entry","plan_entry_lost"]);function We(e){const t=e??{},i=t.error&&"object"==typeof t.error?t.error:t;return i.translation_key&&Ke.has(i.translation_key)?{code:i.translation_key}:"number"==typeof i.code?{code:"offline"}:"string"==typeof i.code&&i.code?i.translation_placeholders?{code:i.code,where:i.translation_placeholders}:{code:i.code}:(e instanceof Error&&console.error(e),{code:"unknown"})}function Ze(e,t="err_unknown"){return Oe(e&&He[e.code]||t)}const Ve=e=>String(e).padStart(2,"0"),Ge=e=>`${e.getFullYear()}-${Ve(e.getMonth()+1)}-${Ve(e.getDate())}`,Je=e=>{const[t,i,s]=e.split("-").map(Number);return new Date(t,(i??1)-1,s??1)},Ye=(e,t)=>{const i=Je(e);return i.setDate(i.getDate()+t),Ge(i)},Xe=e=>Ye(e,-(Je(e).getDay()+6)%7),Qe=e=>Array.from({length:7},(t,i)=>Ye(e,i)),et=new Map,tt=e=>{const t=`${Le()}|${JSON.stringify(e)}`;let i=et.get(t);return i||et.set(t,i=new Intl.DateTimeFormat(Le(),e)),i},it=e=>tt({weekday:"long"}).format(Je(e)),st=e=>tt({weekday:"short"}).format(Je(e)).replace(/\.$/,"").slice(0,2),nt=e=>tt({day:"numeric",month:"numeric"}).format(Je(e)),at=e=>`${it(e)}, ${nt(e)}`,ot=(e,t)=>e===t?Oe("today_lc"):e===Ye(t,1)?Oe("tomorrow_lc"):it(e),rt=e=>`${nt(e)}–${nt(Ye(e,6))}`,lt=e=>{if(null==e||!Number.isFinite(e)||e<=0)return"";const t=Math.round(e),i=Math.floor(t/60),s=t%60;return i?s?Oe("hours_minutes",{h:i,m:s}):Oe("hours",{h:i}):Oe("minutes",{n:s})},dt=e=>Be("servings",e),ht=(e,t)=>null==e||!Number.isInteger(e)||e<1||e>99?null:e>=2&&e<=8?t:e,ct=e=>e.toLocaleString(Le(),{maximumFractionDigits:3,useGrouping:!1}),pt={.25:"¼",.5:"½",.75:"¾"},ut=e=>{const t=Math.floor(e),i=pt[String(Math.round(1e3*(e-t))/1e3)];return i?`${t>0?t:""}${i}`:ct(e)},ft={Zehe:"Zehen",Dose:"Dosen",Prise:"Prisen",Packung:"Packungen",Scheibe:"Scheiben",Stange:"Stangen",Flasche:"Flaschen",Glas:"Gläser"},gt=(e,t)=>"de"===qe&&t>1?ft[e]??e:e,mt=e=>{const t=Number(e.trim());return Number.isFinite(t)?ct(t):e},bt=e=>{const t=(e=>{const t=[];let i=0,s="";for(let n=0;n<e.length;n++){const a=e[n];"("===a?i+=1:")"===a&&i>0&&(i-=1);const o=/\d/.test(e[n-1]??"")&&/\d/.test(e[n+1]??"");","!==a||0!==i||o?s+=a:(t.push(s.trim()),s="")}return t.push(s.trim()),t.filter(Boolean)})(e.trim());if(!t.length)return{qty:"",note:""};const i=(e=>{const t=/^(\d+(?:[.,]\d+)?)[ \t]*(\p{L}[\p{L}.]*)?(.*)$/u.exec(e);if(!t||/^\d{1,3}\.\d{2}0$/.test(t[1]))return e;const i=Number(t[1].replace(",","."));return Number.isFinite(i)?`${ut(i)}${t[2]?` ${gt(t[2],i)}`:""}${t[3]}`:e})(t[0]);return(/^[\d¼½¾]/.test(i)?i.length<=16:i.length<=8&&!i.startsWith("("))?{qty:i,note:t.slice(1).join(", ")}:{qty:"",note:t.join(", ")}},vt=e=>{const t=(t,i=0)=>({title:e.slice(0,t+i).trim().replace(/[,–-]$/,"").trim(),sub:e.slice(t+i).replace(/^[,\s]+/,"").trim()});let i=e.indexOf("! ");if(i>0)return t(i,1);if(i=e.search(/,? dazu /),i>0)return t(i);if(e.length>44)for(const s of[" mit "," with "," in "])if(i=e.indexOf(s),i>8)return t(i);return{title:e,sub:""}},kt=e=>{const t=vt(e).title,i=t.search(/,| (mit|in|auf|an|aus|vom|von|nach|à la|alla|with) /);return i>2?t.slice(0,i).trim():t},yt=e=>{if(!e)return!1;try{const t=new URL(e.trim());return"https:"===t.protocol||"http:"===t.protocol}catch{return!1}},_t=e=>yt(e)?new URL(e.trim()).hostname.replace(/^www\./,""):"",wt=e=>({kind:"own",id:e}),xt=e=>({kind:"hit",key:e}),$t=e=>"own"===e.kind?`o${e.id}`:`h${e.key}`,St=(e,t)=>$t(e)===$t(t),zt={einkauf:"/eatfresh/shopping",picnic:"/eatfresh/shopping"},At=zt.einkauf,Tt=e=>"own"===e.kind?String(e.id):`treffer/${(e=>{let t="";for(const i of(new TextEncoder).encode(e))t+=String.fromCharCode(i);return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")})(e.key)}`,Ct=e=>"aendern"===e.name?`rezept/${e.id}/aendern`:"neu"===e.name?"rezept/neu":"rezept"===e.name?"own"===e.ref.kind?`rezept/${e.ref.id}`:Tt(e.ref):"kochen"===e.name?`kochen/${Tt(e.ref)}`:e.name,Et=e=>e&&/^[1-9]\d{0,14}$/.test(e)?wt(Number(e)):null,Rt=e=>{const t=e?(e=>{try{const t=atob(e.replace(/-/g,"+").replace(/_/g,"/")),i=new TextDecoder("utf-8",{fatal:!0}).decode(Uint8Array.from(t,e=>e.charCodeAt(0)));return i||null}catch{return null}})(e):null;return t?xt(t):null},Mt=e=>{const t=e.replace(/^\/+|\/+$/g,"").split("/");let i=null;switch(t[0]){case"":case"start":return 1===t.length?{name:"start"}:null;case"woche":return 1===t.length?{name:"woche"}:null;case"rezepte":return 1===t.length?{name:"rezepte"}:null;case"rezept":return 2===t.length&&"neu"===t[1]?{name:"neu"}:(i=2===t.length||3===t.length&&"aendern"===t[2]?Et(t[1]):null,"own"===i?.kind&&3===t.length?{name:"aendern",id:i.id}:i?{name:"rezept",ref:i}:null);case"treffer":return i=2===t.length?Rt(t[1]):null,i?{name:"rezept",ref:i}:null;case"kochen":return i=2===t.length?Et(t[1]):3===t.length&&"treffer"===t[1]?Rt(t[2]):null,i?{name:"kochen",ref:i}:null;default:return null}},Dt=e=>{window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:e}}))};const Ft=new class{constructor(){this.route={name:"start"},this.epoch=0,this.restore=null,this.stack=["start"],this.scroll=new Map,this.listeners=new Set,this.listening=!1,this.guard=null}hold(e){this.guard=e}ask(e){return!this.guard||this.guard(e)}enter(){if(!this.listening){this.listening=!0;const e=()=>this.sync();window.addEventListener("location-changed",e),window.addEventListener("popstate",e)}const e=this.read();this.route=(null===e?null:Mt(e))??{name:"start"},this.stack=[Ct(this.route)],this.scroll.clear(),this.restore=null,this.epoch+=1,setTimeout(()=>{const e=this.read();this.forward(e)||""!==e||this.name()},0);for(const e of this.listeners)e()}name(){history.replaceState(history.state,"",this.link({name:"start"})),Dt(!0)}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}read(){const e=location.pathname,t=Ce.prefix;return e===t||e===`${t}/`?"":e.startsWith(`${t}/`)?e.slice(t.length+1):null}forward(e){const t=null===e?"":e.replace(/\/+$/,""),i=Object.prototype.hasOwnProperty.call(zt,t)?zt[t]:void 0;return!!i&&(history.replaceState(history.state,"",i),Dt(!0),!0)}link(e){return`${Ce.prefix}/${Ct(e)}`}sync(){const e=this.read();if(null===e||this.forward(e))return;if(""===e)return void this.name();const t=Mt(e)??{name:"start"},i=Ct(this.route),s=Ct(t);if(s!==i){if(this.guard){const e=this.stack[this.stack.length-2]===s,i=this.link(t);if(!this.guard(()=>e?history.back():this.goPath(i)))return history.pushState(null,"",this.link(this.route)),void Dt(!0)}this.scroll.set(i,Ce.scrollY()),this.stack[this.stack.length-2]===s?(this.stack.pop(),this.restore=this.scroll.get(s)??0):(this.stack.push(s),this.restore=null),this.route=t,this.epoch+=1;for(const e of this.listeners)e()}}go(e){Ct(e)!==Ct(this.route)&&this.ask(()=>this.go(e))&&(history.pushState(null,"",this.link(e)),Dt(!1))}goPath(e){e!==location.pathname&&this.ask(()=>this.goPath(e))&&(history.pushState(null,"",e),Dt(!1))}replace(e,t=!1){const i=Ct(e);if(i!==Ct(this.route)){this.route=e,this.stack[this.stack.length-1]=i,t&&(this.restore=null,this.epoch+=1),history.replaceState(history.state,"",this.link(e)),Dt(!0);for(const e of this.listeners)e()}}get previous(){return this.stack[this.stack.length-2]??null}back(e){this.ask(()=>this.back(e))&&(this.stack.length>1?history.back():this.go(e))}close(e){this.ask(()=>this.close(e))&&(this.stack.length>1?history.back():this.replace(e,!0))}},Nt=e=>Ft.link(e);function qt(e,t={}){const i=Ce.hass;return i?i.callWS({type:e,...t}):Promise.reject({code:"offline"})}const Pt={401:"photo_auth",408:"photo_timeout",413:"photo_too_large",415:"invalid_format",422:"photo_unreadable",503:"not_loaded"};const Ut=3e4,Lt=e=>({data:e,state:"idle",failure:null,at:0,seq:0}),It=e=>({ok:!0,value:e}),Ot=e=>({ok:!1,failure:We(e)}),Bt=e=>e.trim().toLocaleLowerCase(),jt=e=>`${e.id}@${e.date}`,Ht=e=>e.image?{small:e.image_small||e.image,large:e.image_large||e.image,color:e.color||null}:null,Kt=e=>({id:e.kitchenowl_id,name:e.name??"",photo:Ht(e),servings:e.servings??null,base:e.base??null,onList:!!e.on_list}),Wt=(e,t,i)=>Bt([e,...t,...i].join(" ")),Zt=e=>({id:e.kitchenowl_id,name:e.name??"",photo:Ht(e),source:e.source??null,minutes:e.time??null,yields:e.yields??null,tags:e.tags??[],hidden:!!e.hidden,items:e.items??[],hay:Wt(e.name??"",e.tags??[],e.items??[])});function Vt(e){const t=e.trim();if(!t)return"";try{const e=new URL(t.includes("//")?t:`https://${t}`),i=e.hostname.toLowerCase().replace(/\.$/,"").replace(/^www\./,""),s=e.pathname.replace(/\/+$/,""),n=[...e.searchParams.entries()].filter(([e])=>!/^(utm_.*|fbclid|gclid|ref|share)$/i.test(e)).map(([e,t])=>`${e}=${t}`).sort().join("&");let a=s;try{a=decodeURIComponent(s)}catch{}return`${i}${e.port?`:${e.port}`:""}${a}${n?`?${n}`:""}`}catch{return""}}const Gt=e=>({ref:xt(e.key),title:e.title??"",photo:Ht(e),minutes:e.total_time??null,sourceId:e.source??"",url:e.url??"",servings:null}),Jt=(e,t)=>{const i=(e.name??"").trim(),s=(e.raw??"").trim(),n=!(null!=e.amount||!!e.unit)&&i&&s.length>i.length&&Bt(s).endsWith(Bt(i))?s.slice(0,s.length-i.length).trim():"";return{name:i||s,desc:n,amount:e.amount??null,unit:e.unit??null,note:e.note??null,roundedFrom:e.portion?.rounded_from??null,missing:t.has(Bt(i||s))}},Yt=(e,t)=>{const i=t.recipe;return{ref:e,id:t.kitchenowl_id??null,title:i.title??"",photo:Ht(i),url:i.url??"",sourceId:i.source??"",minutes:i.total_time??null,ingredients:(i.ingredients??[]).map(e=>Jt(e,new Set)),steps:i.steps??[],tags:i.tags??[],saved:!!t.favorite,missing:[],servings:i.servings??null,base:i.servings??null,start:i.servings??null,scalable:!1}},Xt=e=>"collection"===e.kind?{ref:wt(e.recipe_id),title:e.title??"",photo:Ht(e),minutes:e.total_time??null,sourceId:"",url:"",servings:e.servings??null}:{ref:xt(e.key),title:e.title??"",photo:Ht(e),minutes:e.total_time??null,sourceId:e.source??"",url:e.url??"",servings:null};const Qt=new class{constructor(e){this.api=e,this.listeners=new Set,this.queue=Promise.resolve(),this.base={days:new Map,notes:new Map,unscheduled:[]},this.shown=null,this.weeks=new Map,this.ops=[],this.reads=0,this.looseApplied=0,this.marks=0,this.coreToday="",this.standard=3,this.nextTemp=-1,this.planServings=new Map,this.cookbook=Lt([]),this.cookIndex={of:[],byId:new Map},this.slots=new Map,this.ideasStock=Lt({list:[],fromSites:!0}),this.openStock=Lt(null),this.sourcesStock=Lt([]),this.tagsStock=Lt({categories:[],tags:[]}),this.hitSaved=new Map,this.hitUrls=new Map,this.hearts=new Map,this.taps=0,this.kept=new Map,this.ideasBusy=!1,this.readCookbook=async()=>(await this.api.cookbook()).map(Zt),this.readIdeas=async()=>{const e=await this.api.suggestions(6),t=(e.suggestions??[]).filter(e=>e&&("collection"===e.kind||"new"===e.kind)).map(Xt);return{list:t,fromSites:!1!==e.sources_ok}}}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}emit(){for(const e of this.listeners)e()}enqueue(e){const t=this.queue.then(e);return this.queue=t.catch(()=>{}),t}async fill(e,t){const i=++e.seq;"ready"!==e.state&&(e.state="loading",this.emit());try{const s=await t();if(i!==e.seq)return;e.data=s,e.state="ready",e.failure=null,e.at=Date.now()}catch(t){if(i!==e.seq)return;e.failure=We(t),"ready"!==e.state&&(e.state="error")}this.emit()}need(e,t){"loading"!==e.state&&("ready"===e.state&&Date.now()-e.at<Ut||this.fill(e,t))}visit(e,t=!1){if(Ce.hass&&(this.needPlan(),"start"!==e.name&&"woche"!==e.name&&"rezepte"!==e.name||this.needCookbook(),"start"===e.name&&(this.need(this.openStock,()=>this.api.listOpen()),this.needIdeas(t),this.needSources()),"rezepte"===e.name&&(this.needIdeas(t),this.needSources(),this.needTags()),"aendern"!==e.name&&"neu"!==e.name||(this.needCookbook(),this.needTags()),"rezept"===e.name||"kochen"===e.name)){const t=this.slots.get($t(this.resolve(e.ref)));t?.recipe&&"ready"===t.state&&Date.now()-t.at>=Ut&&this.loadRecipe(t,t.want??(t.recipe.scalable?t.recipe.servings:null))}}retry(){"error"===this.planState&&this.loadMain(),"error"===this.cookbook.state&&this.needCookbook(),"error"===this.openStock.state&&this.fill(this.openStock,()=>this.api.listOpen()),"error"===this.tagsStock.state&&this.fill(this.tagsStock,()=>this.api.tags())}get today(){return this.coreToday||((e,t)=>{if(t)try{return new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit"}).format(e)}catch{}return Ge(e)})(new Date,Ce.zone)}get thisMonday(){return Xe(this.today)}get defaultServings(){return this.standard}meta(e){let t=this.weeks.get(e);return t||this.weeks.set(e,t={has:!1,at:0,applied:0,pending:0,failure:null}),t}weekState(e){const t=this.weeks.get(e);return t?t.has?"ready":t.pending>0?"loading":t.failure?"error":"idle":"idle"}weekFailure(e){return this.weeks.get(e)?.failure??null}get planState(){return this.weekState(this.thisMonday)}boardState(e=this.thisMonday){const t=this.weekState(e);return"ready"!==t?t:"idle"===this.cookbook.state||"loading"===this.cookbook.state?"loading":"ready"}get planFailure(){return this.weekFailure(this.thisMonday)}get plan(){if(!this.shown){const e={days:new Map([...this.base.days].map(([e,t])=>[e,t.map(e=>({...e}))])),notes:new Map(this.base.notes),unscheduled:this.base.unscheduled.map(e=>({...e}))};for(const t of this.ops)t.apply(e);this.shown=e}return this.shown}planChanged(){this.shown=null,this.emit()}day(e){return{date:e,entries:this.plan.days.get(e)??[],note:this.plan.notes.get(e)??""}}week(e){return Qe(e).map(e=>this.day(e))}entry(e){return this.plan.days.get(e.date)?.find(t=>t.id===e.id)}get unscheduled(){return this.plan.unscheduled}plannedDays(e){return this.week(e).filter(e=>e.entries.length||e.note).length}pending(e){const t=this.today;return this.week(e).filter(e=>e.date>=t).flatMap(e=>e.entries.filter(e=>!e.onList&&e.id>0).map(t=>({id:t.id,date:e.date})))}plannedOn(e){const t=this.today;return[...this.plan.days].filter(([i,s])=>i>=t&&s.some(t=>t.id===e)).map(([e])=>e).sort()}plannedServings(e){const t=this.resolve(e);if("own"!==t.kind)return null;const i=this.plannedOn(t.id)[0];return i?this.entry({id:t.id,date:i})?.servings??null:null}upcoming(e){const t=this.today;return[...this.plan.days].filter(([e])=>e>t).sort(([e],[t])=>e.localeCompare(t)).flatMap(([e,t])=>t.map(t=>({...t,date:e}))).slice(0,e)}needPlan(){const e=this.weeks.get(this.thisMonday);e?.pending||e?.has&&Date.now()-e.at<Ut||this.loadMain()}needWeek(e){const t=this.meta(e);t.pending||t.has&&Date.now()-t.at<Ut||this.loadWeeks(e,1)}retryWeek(e){this.loadWeeks(e,1)}async loadMain(){const e=Ye(this.thisMonday,-7);await this.loadWeeks(e,4);const t=Ye(this.thisMonday,-7);t!==e&&await this.loadWeeks(t,4)}async loadWeeks(e,t){const i=++this.reads,s=this.marks,n=Array.from({length:t},(t,i)=>Ye(e,7*i));for(const e of n)this.meta(e).pending+=1;this.emit();try{const a=await this.api.planRange(e,t);for(const e of n)this.meta(e).pending-=1;this.applyRange(a,i,s)}catch(e){const t=We(e);for(const e of n){const s=this.meta(e);s.pending-=1,i>s.applied&&(s.failure=t)}this.emit()}}applyRange(e,t,i){const s=new Set;for(const i of e.weeks??[]){const n=this.meta(i.week_start);if(!(t<n.applied)){for(const t of i.days??[]){this.base.days.set(t.date,(t.entries??[]).map(Kt));const i=e.notes?.[t.date];i?this.base.notes.set(t.date,i):this.base.notes.delete(t.date)}n.has=!0,n.at=Date.now(),n.applied=t,n.failure=null,s.add(i.week_start)}}const n=t>=this.looseApplied;n&&(this.looseApplied=t,e.today&&(this.coreToday=e.today),e.default_servings&&(this.standard=e.default_servings),this.base.unscheduled=(e.unscheduled??[]).map(Kt)),this.ops=this.ops.filter(e=>{if(null===e.doneAt||e.doneAt>i)return!0;for(const t of s)e.wait.delete(t);return n&&(e.loose=!1),e.wait.size>0||e.loose}),this.planChanged()}addOp(e,t,i=!1){const s=[...new Set(t.filter(e=>!!e).map(Xe))],n={apply:e,mondays:s,wait:new Set(s),loose:i||t.includes(null),doneAt:null};return this.ops.push(n),this.planChanged(),n}settle(e){e.doneAt=++this.marks;for(const t of e.mondays.length?e.mondays:[this.thisMonday])this.loadWeeks(t,1)}undoOp(e){this.ops=this.ops.filter(t=>t!==e),this.planChanged();for(const t of e.mondays.length?e.mondays:[this.thisMonday])this.loadWeeks(t,1)}planAdd(e,t,i){const s=this.resolve(e.ref),n="own"===s.kind?this.cooks.get(s.id):void 0,a={id:"own"===s.kind?s.id:this.nextTemp--,name:e.title,photo:e.photo??n?.photo??null,servings:i??ht(n?.yields,this.standard),base:n?.yields??null,onList:!1},o=this.addOp(e=>{const i=e.days.get(t);i&&!i.some(e=>e.id===a.id)&&i.push({...a}),e.unscheduled=e.unscheduled.filter(e=>e.id!==a.id)},[t],!0);return this.enqueue(async()=>{try{let e=!1;if("hit"===s.kind){const t=await this.keep(s);a.id=t.id,e=t.created,this.planChanged()}return await this.api.planAdd(a.id,t,i),this.settle(o),It({id:a.id,created:e})}catch(e){return this.undoOp(o),Ot(e)}})}planRemove(e){const t=this.addOp(t=>{const i=t.days.get(e.date);i&&t.days.set(e.date,i.filter(t=>t.id!==e.id))},[e.date]);return this.enqueue(async()=>{try{return await this.api.planRemove(e.id,e.date),this.settle(t),It(void 0)}catch(e){return this.undoOp(t),Ot(e)}})}holdRemove(e,t){const i=this.addOp(i=>{if(null===t)i.unscheduled=i.unscheduled.filter(t=>t.id!==e);else{const s=i.days.get(t);s&&i.days.set(t,s.filter(t=>t.id!==e))}},[t]);let s=!1;const n=()=>{s||(s=!0,this.ops=this.ops.filter(e=>e!==i),this.planChanged())};return{cancel:n,commit:()=>s?Promise.resolve(It(void 0)):null!==t&&this.entry({id:e,date:t})?(n(),Promise.resolve(It(void 0))):(s=!0,this.enqueue(async()=>{try{return await this.api.planRemove(e,t),this.settle(i),It(void 0)}catch(e){return this.undoOp(i),Ot(e)}}))}}planMove(e,t,i){const s=this.entry({id:e,date:t}),n=this.addOp(n=>{const a=n.days.get(t),o=a?.find(t=>t.id===e)??s;a&&n.days.set(t,a.filter(t=>t.id!==e));const r=n.days.get(i);r&&o&&!r.some(t=>t.id===e)&&r.push({...o})},[t,i]);return this.enqueue(async()=>{try{return await this.api.planMove(e,t,i),this.settle(n),It(void 0)}catch(e){return this.undoOp(n),Ot(e)}})}setPlanServings(e,t,i){const s=jt(e);let n=this.planServings.get(s);if(n)n.box.n=t,n.done=i,this.planChanged();else{const a={n:t},o=this.addOp(t=>{const i=t.days.get(e.date)?.find(t=>t.id===e.id);i&&(i.servings=a.n)},[e.date]);n={key:e,box:a,op:o,timer:0,done:i},this.planServings.set(s,n)}window.clearTimeout(n.timer),n.timer=window.setTimeout(()=>this.sendPlanServings(s),400)}sendPlanServings(e){const t=this.planServings.get(e);if(!t)return;window.clearTimeout(t.timer),this.planServings.delete(e);const{key:i,box:s,op:n,done:a}=t,o=s.n;this.enqueue(async()=>{try{await this.api.planServings(i.id,i.date,o),this.settle(n),a(null)}catch(e){this.undoOp(n),a(We(e))}})}flushPlanServings(){for(const e of[...this.planServings.keys()])this.sendPlanServings(e)}planNote(e,t){return this.enqueue(async()=>{try{await this.api.planNote(e,t);const i=this.addOp(i=>{t?i.notes.set(e,t):i.notes.delete(e)},[e]);return this.settle(i),It(void 0)}catch(e){return Ot(e)}})}planToList(e){const t=new Set(e.map(jt)),i=this.addOp(e=>{for(const[i,s]of e.days)for(const e of s)t.has(jt({id:e.id,date:i}))&&(e.onList=!0)},e.map(e=>e.date));return this.enqueue(async()=>{const s=[];for(let t=0;t<e.length;t+=42){const n=e.slice(t,t+42);try{const e=await this.api.planToList(n.map(e=>({kitchenowl_id:e.id,date:e.date})));for(const t of e.results??[])"failed"===t.status&&s.push({id:t.kitchenowl_id,date:t.date,failure:{code:t.error??"unknown"}})}catch(n){if(0===t)return this.undoOp(i),Ot(n);const a=We(n);for(const i of e.slice(t))s.push({...i,failure:a});break}}for(const e of s)t.delete(jt(e));return this.settle(i),this.planChanged(),this.fill(this.openStock,()=>this.api.listOpen()),It({done:e.filter(e=>t.has(jt(e))),failed:s})})}get cooks(){return this.cookIndex.of!==this.cookbook.data&&(this.cookIndex={of:this.cookbook.data,byId:new Map(this.cookbook.data.map(e=>[e.id,e]))}),this.cookIndex.byId}needCookbook(){this.need(this.cookbook,this.readCookbook)}wantCookbook(){"error"===this.cookbook.state?this.reloadCookbook():this.needCookbook()}reloadCookbook(){return this.fill(this.cookbook,this.readCookbook)}get cookbookState(){return this.cookbook.state}get cookbookFailure(){return this.cookbook.failure}get saved(){return this.cookbook.data.filter(e=>!e.hidden)}cook(e){return this.cooks.get(e)}get hiddenRecipes(){return this.cookbook.data.filter(e=>e.hidden)}find(e){const t=Bt(e).split(/\s+/).filter(Boolean);return this.saved.filter(e=>t.every(t=>e.hay.includes(t)))}needTags(){this.need(this.tagsStock,()=>this.api.tags())}get tagsSettled(){return"ready"===this.tagsStock.state||"error"===this.tagsStock.state}get allTags(){const{categories:e,tags:t}=this.tagsStock.data,i=this.cookbook.data.flatMap(e=>e.tags);return this.order([...new Set([...e,...t,...i])])}order(e){const{categories:t,tags:i}=this.tagsStock.data,s=e=>{const s=t.indexOf(e);if(s>=0)return s;const n=i.indexOf(e);return n>=0?t.length+n:Number.MAX_SAFE_INTEGER};return[...e].sort((e,t)=>s(e)-s(t)||e.localeCompare(t))}shelves(e=this.saved){const t=new Map;for(const i of e)for(const e of new Set(i.tags))t.set(e,(t.get(e)??0)+1);return this.order([...t.keys()]).map(e=>({tag:e,count:t.get(e)??0}))}showTags(e,t){this.cookbook.data=this.cookbook.data.map(i=>i.id===e?{...i,tags:t,hay:Wt(i.name,t,i.items)}:i);const i=this.slots.get($t(wt(e)));i?.recipe&&(i.recipe={...i.recipe,tags:t}),this.emit()}setTags(e,t){const i=this.cook(e)?.tags??this.slots.get($t(wt(e)))?.recipe?.tags??[];return this.showTags(e,t),this.enqueue(async()=>{try{const i=await this.api.setTags(e,t);return this.showTags(e,i),this.reloadCookbook(),this.fill(this.tagsStock,()=>this.api.tags()),It({tags:i})}catch(t){return this.showTags(e,i),Ot(t)}})}resolve(e){if("own"===e.kind)return e;const t=this.kept.get(e.key);return void 0===t?e:wt(t)}isSaved(e){const t=this.hearts.get($t(e));if(void 0!==t)return t.saved;const i=this.resolve(e),s=this.hearts.get($t(i));if(void 0!==s)return s.saved;if("own"===i.kind){let e;for(const[t,s]of this.kept){const n=s===i.id?this.hearts.get($t(xt(t))):void 0;n&&(!e||n.tap>e.tap)&&(e=n)}if(e)return e.saved}if("hit"===i.kind)return this.slots.get($t(i))?.recipe?.saved??this.hitSaved.get(i.key)??!1;const n=this.cooks.get(i.id);return n?!n.hidden:this.slots.get($t(i))?.recipe?.saved??!0}async keep(e){const t=await this.api.favorite(e.key);this.adopt(e,t.kitchenowl_id);const i=this.cooks.get(t.kitchenowl_id);i&&(i.hidden=!1);const s=this.slots.get($t(wt(t.kitchenowl_id)));return s?.recipe&&!s.recipe.saved&&(s.recipe={...s.recipe,saved:!0}),this.hitSaved.delete(e.key),{id:t.kitchenowl_id,created:!!t.created,tags:Array.isArray(t.tags)?t.tags:[]}}keptIdOf(e){const t=this.slots.get($t(xt(e)))?.recipe;if(null!=t?.id)return t.id;const i=t?.url||this.hitUrls.get(e)||this.ideasStock.data.list.find(t=>"hit"===t.ref.kind&&t.ref.key===e)?.url||"",s=Vt(i);if(!s)return null;const n=this.cookbook.data.find(e=>Vt(e.source??"")===s);return n?n.id:null}noteHits(e){for(const t of e)this.kept.has(t.key)||this.hitSaved.set(t.key,!!t.favorite),t.url&&this.hitUrls.set(t.key,t.url)}adopt(e,t){this.kept.set(e.key,t);const i=wt(t),s=this.slots.get($t(e));s?.recipe&&!this.slots.has($t(i))&&this.slots.set($t(i),{...s,ref:i,at:0,seq:0,want:null,asked:null,timer:0,recipe:{...s.recipe,ref:i,id:t,saved:!0}});const n=this.ideasStock.data;this.ideasStock.data={...n,list:n.list.map(t=>St(t.ref,e)?{...t,ref:i}:t)},this.reloadCookbook(),this.emit()}setSaved(e,t){const i=$t(this.resolve(e)),s=++this.taps;this.hearts.set(i,{saved:t,tap:s}),this.emit();const n=()=>{this.hearts.get(i)?.tap===s&&this.hearts.delete(i)};return this.enqueue(async()=>{try{const i=this.resolve(e);let s,a=i;if("hit"===i.kind&&t){const e=await this.keep(i);a=wt(e.id),s=e.tags}else if("hit"===i.kind){const e=this.keptIdOf(i.key);if(null===e){await this.api.unfavorite(i.key),this.hitSaved.set(i.key,!1);const e=this.slots.get($t(i));e?.recipe?.saved&&(e.recipe={...e.recipe,saved:!1})}else await this.api.hide(e),this.adopt(i,e),this.hitSaved.delete(i.key),a=wt(e)}else t?await this.api.unhide(i.id):await this.api.hide(i.id);if(n(),"own"===a.kind){const e=this.cooks.get(a.id);e&&(e.hidden=!t);const i=this.slots.get($t(a));i?.recipe&&(i.recipe={...i.recipe,saved:t}),this.reloadCookbook()}return this.emit(),It({ref:a,tags:s})}catch(e){return n(),this.emit(),Ot(e)}})}async keepLink(e){let t;try{t=await this.api.recipeByUrl(e)}catch(e){return Ot(e)}const i=xt(t.recipe.key),s=this.slot(i);return s.seq+=1,s.recipe=Yt(i,t),s.state="ready",s.failure=null,s.at=Date.now(),this.enqueue(async()=>{try{const e=await this.keep(i),t=this.slots.get($t(wt(e.id)));return!e.created&&t?.recipe?.sourceId&&this.slots.delete($t(wt(e.id))),this.emit(),It({id:e.id,key:i.key,created:e.created,tags:e.tags})}catch(e){return Ot(e)}})}undoLink(e,t){const i=$t(wt(t)),s=++this.taps;this.hearts.set(i,{saved:!1,tap:s}),this.emit();const n=()=>{this.hearts.get(i)?.tap===s&&this.hearts.delete(i)};return this.enqueue(async()=>{try{await this.api.unfavorite(e),await this.api.hide(t),n();const s=this.cooks.get(t);s&&(s.hidden=!0);const a=this.slots.get(i);return a?.recipe&&(a.recipe={...a.recipe,saved:!1}),this.reloadCookbook(),this.emit(),It(void 0)}catch(e){return n(),this.reloadCookbook(),this.emit(),Ot(e)}})}slot(e){const t=$t(e);let i=this.slots.get(t);if(i)this.slots.delete(t);else{i={ref:e,state:"idle",failure:null,at:0,seq:0,recipe:null,want:null,asked:null,timer:0};for(const e of[...this.slots.keys()].slice(0,Math.max(0,this.slots.size-12+1)))this.slots.delete(e)}return this.slots.set(t,i),i}recipe(e){const t=this.slots.get($t(this.resolve(e)));if(!t)return{state:"idle",failure:null,recipe:null,servings:null,busy:!1};const i=t.want??t.recipe?.servings??null;return{state:t.recipe?"ready":t.state,failure:t.failure,recipe:t.recipe,servings:i,busy:null!==t.want}}wantRecipe(e,t=null,i=!1){const s=this.resolve(e),n=this.slot(s);if("loading"===n.state)return void(i||null===t||t===n.asked||this.loadRecipe(n,t));const a=n.recipe;if(a&&"error"!==n.state){const e=i||!a.scalable?null:t??a.start,s=null===e||null!==n.want||a.servings===e;if(s&&Date.now()-n.at<Ut)return;return void this.loadRecipe(n,s?n.want??(a.scalable?a.servings:null):e)}this.loadRecipe(n,t)}async loadRecipe(e,t){const i=++e.seq,s=e.ref;e.recipe||(e.state="loading",e.failure=null,e.asked=t,this.emit());try{const n="own"===s.kind?(e=>{const t=e.recipe,i=e.portions,s=Array.isArray(e.missing)?e.missing:[],n=new Set(s.map(Bt)),a=!!i?.scalable;return{ref:wt(e.kitchenowl_id),id:e.kitchenowl_id,title:t.title??"",photo:Ht(t),url:t.url??"",sourceId:"",minutes:t.total_time??null,ingredients:(t.ingredients??[]).map(e=>Jt(e,n)),steps:t.steps??[],tags:e.tags??t.tags??[],saved:!e.hidden,missing:s,servings:a?i?.servings??i?.start??null:t.servings??i?.base??null,base:i?.base??t.servings??null,start:i?.start??null,scalable:a}})(await this.api.ownRecipe(s.id,t??void 0)):Yt(s,await this.api.hitRecipe(s.key));return i!==e.seq||(e.recipe=n,e.state="ready",e.failure=null,e.at=Date.now(),e.want=null,"hit"===s.kind&&n.saved&&null!==n.id&&this.adopt(s,n.id),this.emit()),It(void 0)}catch(t){return i!==e.seq?It(void 0):(e.failure=We(t),e.recipe||(e.state="error"),e.want=null,this.emit(),{ok:!1,failure:e.failure})}}setRecipeServings(e,t,i){const s=this.slots.get($t(this.resolve(e)));s?.recipe?.scalable&&(s.want=t,s.seq+=1,window.clearTimeout(s.timer),s.timer=window.setTimeout(()=>{this.loadRecipe(s,t).then(e=>{e.ok||i(e.failure)})},250),this.emit())}recipeToList(e,t){const i=this.resolve(e);return this.enqueue(async()=>{try{const e="hit"===i.kind,s="hit"===i.kind?(await this.keep(i)).id:i.id,n=await this.api.recipeToList(s,t);return this.fill(this.openStock,()=>this.api.listOpen()),It({added:n,kept:e})}catch(e){return Ot(e)}})}restoreMissing(e){return this.missing(e,()=>this.api.restore(e))}forgetMissing(e){return this.missing(e,()=>this.api.forget(e))}missing(e,t){return this.enqueue(async()=>{try{const i=await t(),s=this.slots.get($t(wt(e)));return s&&await this.loadRecipe(s,s.want??(s.recipe?.scalable?s.recipe.servings:null)),It({left:Array.isArray(i?.missing)?i.missing.length:0})}catch(e){return Ot(e)}})}async recipeForm(e){try{return It(await this.api.recipeForm(e))}catch(e){return Ot(e)}}async uploadPhoto(e){try{return It(await this.api.uploadPhoto(e))}catch(e){return Ot(e)}}showEdit(e,t,i){const s=t.photo?Ht(i):void 0,n=Array.isArray(i.tags)?i.tags:t.tags;this.cookbook.data=this.cookbook.data.map(i=>{if(i.id!==e)return i;const a={...i};return void 0!==t.title&&(a.name=t.title),void 0!==t.time&&(a.minutes=t.time),void 0!==t.servings&&(a.yields=t.servings),t.ingredients&&(a.items=t.ingredients.map(e=>e.name)),n&&(a.tags=n),void 0!==s&&(a.photo=s),a.hay=Wt(a.name,a.tags,a.items),a});const a=this.slots.get($t(wt(e)));if(a?.recipe){const e={...a.recipe};void 0!==t.title&&(e.title=t.title),void 0!==t.time&&(e.minutes=t.time),t.steps&&(e.steps=t.steps),n&&(e.tags=n),void 0!==s&&(e.photo=s),a.recipe=e}this.emit()}rereadRecipe(e){this.reloadCookbook(),this.fill(this.tagsStock,()=>this.api.tags());const t=this.slots.get($t(wt(e)));t&&(window.clearTimeout(t.timer),this.loadRecipe(t,t.want??(t.recipe?.scalable?t.recipe.servings:null))),this.loadMain()}updateRecipe(e,t,i){return this.enqueue(async()=>{try{const s=await this.api.updateRecipe(e,t,i);return this.showEdit(e,i,s),this.rereadRecipe(e),It(s)}catch(e){return Ot(e)}})}createRecipe(e,t){return this.enqueue(async()=>{try{const i=await this.api.createRecipe(e,t);return this.rereadRecipe(i.kitchenowl_id),It(i)}catch(e){return Ot(e)}})}undoUpdate(e,t){return this.enqueue(async()=>{try{const i=await this.api.undoUpdate(t);return this.rereadRecipe(e),It(i)}catch(t){return this.rereadRecipe(e),Ot(t)}})}needIdeas(e=!1){const t=this.ideasStock;"loading"!==t.state&&("ready"!==t.state||e&&Date.now()-t.at>=Ut)&&this.fill(t,this.readIdeas)}async otherIdeas(){this.ideasBusy||(this.ideasBusy=!0,this.emit(),await this.fill(this.ideasStock,this.readIdeas),this.ideasBusy=!1,this.emit())}get ideas(){return this.ideasStock.data.list}get ideasFromSites(){return this.ideasStock.data.fromSites}get ideasState(){return this.ideasStock.state}get listOpen(){return this.openStock.data}needSources(){this.need(this.sourcesStock,()=>this.api.sources())}sourceName(e){return this.sourcesStock.data.find(t=>t.id===e)?.name??""}get canSearch(){return"ready"!==this.sourcesStock.state||this.sourcesStock.data.some(e=>e.enabled&&e.searchable)}}(new class{planRange(e,t){return qt("eatfresh/planner/range",{...e?{start:e}:{},weeks:t})}async planAdd(e,t,i){await qt("eatfresh/planner/add",{kitchenowl_id:e,date:t,...null!=i?{servings:i}:{}})}async planRemove(e,t){await qt("eatfresh/planner/remove",{kitchenowl_id:e,...t?{date:t}:{}})}async planMove(e,t,i){await qt("eatfresh/planner/move",{kitchenowl_id:e,from_date:t,to_date:i})}async planServings(e,t,i){await qt("eatfresh/planner/set_servings",{kitchenowl_id:e,date:t,servings:i})}async planNote(e,t){await qt("eatfresh/planner/note",{date:e,text:t})}planToList(e){return qt("eatfresh/planner/shopping_list",{entries:e})}async cookbook(){return(await qt("eatfresh/collection",{include_hidden:!0})).recipes??[]}ownRecipe(e,t){return qt("eatfresh/collection/recipe",{kitchenowl_id:e,...null!=t?{servings:t}:{}})}hitRecipe(e){return qt("eatfresh/recipe",{key:e})}recipeByUrl(e){return qt("eatfresh/recipe",{url:e})}favorite(e){return qt("eatfresh/favorite",{key:e})}async unfavorite(e){await qt("eatfresh/unfavorite",{key:e})}async hide(e){await qt("eatfresh/collection/hide",{kitchenowl_id:e})}async unhide(e){await qt("eatfresh/collection/unhide",{kitchenowl_id:e})}restore(e){return qt("eatfresh/collection/restore",{kitchenowl_id:e})}forget(e){return qt("eatfresh/collection/forget",{kitchenowl_id:e})}async tags(){const e=await qt("eatfresh/tags");return{categories:e.categories??[],tags:e.tags??[]}}async setTags(e,t){return(await qt("eatfresh/collection/set_tags",{kitchenowl_id:e,tags:t})).tags??t}recipeForm(e){return qt("eatfresh/collection/recipe_form",{kitchenowl_id:e})}updateRecipe(e,t,i){return qt("eatfresh/collection/update",{kitchenowl_id:e,revision:t,...i})}createRecipe(e,t){return qt("eatfresh/collection/create",{request_id:e,...t})}undoUpdate(e){return qt("eatfresh/collection/undo_update",{undo_token:e})}async uploadPhoto(e){const t=Ce.hass;if(!t?.fetchWithAuth)throw{code:"offline"};let i;try{i=await t.fetchWithAuth("/api/eatfresh/photo",{method:"POST",body:e,headers:{"Content-Type":e.type||"image/jpeg"}})}catch{throw{code:"offline"}}if(i.ok)return await i.json();if(408===i.status)throw{code:"photo_timeout"};let s="";try{s=String((await i.json()).code??"")}catch{}throw{code:s||Pt[i.status]||"photo_failed"}}async recipeToList(e,t){return(await qt("eatfresh/shopping_list/add",{kitchenowl_ids:[e],...null!=t?{servings:t}:{}})).added??0}search(e){return qt("eatfresh/search",{query:e})}suggestions(e){return qt("eatfresh/suggestions",{count:e})}async sources(){return(await qt("eatfresh/sources")).sources??[]}async listOpen(){return(await qt("eatfresh/shopping/summary")).open??0}});class ei{constructor(e,...t){this.host=e,this.off=[],this.sources=t,e.addController(this)}hostConnected(){this.off=this.sources.map(e=>e.subscribe(()=>this.host.requestUpdate()))}hostDisconnected(){for(const e of this.off)e();this.off=[]}}const ti=new class{constructor(){this.layout="phone",this.navTop=!1,this.menu=!1,this.sheet=null,this.toast=null,this.checked=new Map,this.listeners=new Set,this.timer=0,this.seq=0}followWidth(e){const t=e=>{if(e<=0)return;const t=e>=1100?"desk":e>=700?"tablet":"phone",i=e>=900;t===this.layout&&i===this.navTop||(this.layout=t,this.navTop=i,this.emit())};t(e.getBoundingClientRect().width),this.observer?.disconnect(),this.observer=new ResizeObserver(e=>t(e[e.length-1].contentRect.width)),this.observer.observe(e)}setMenu(e){e!==this.menu&&(this.menu=e,this.emit())}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}emit(){for(const e of this.listeners)e()}openSheet(e){this.sheet=e,this.emit()}closeSheet(){this.sheet&&(this.sheet=null,this.emit())}show(e,t){const i=this.toast;return window.clearTimeout(this.timer),this.toast={id:++this.seq,...e},this.timer=window.setTimeout(()=>this.hush(),t),this.emit(),i?.gone?.(),this.toast.id}say(e,t,i,s){return this.show({text:e,alert:!1,action:t,gone:i,more:s},s?9e3:t?6e3:3200)}amend(e,t,i){const s=this.toast;s&&s.id===e&&(this.toast={...s,text:t,more:i},i&&(window.clearTimeout(this.timer),this.timer=window.setTimeout(()=>this.hush(),9e3)),this.emit())}fail(e,t){return this.show({text:e,alert:!0,action:t},6e3)}hush(){window.clearTimeout(this.timer);const e=this.toast;e&&(this.toast=null,this.emit(),e.gone?.())}async act(e="action"){const t=this.toast,i=t?.[e];t&&i&&(window.clearTimeout(this.timer),this.toast=null,this.emit(),await i.run())}isChecked(e,t){return this.checked.get(e)?.has(t)??!1}toggleChecked(e,t){let i=this.checked.get(e);i||this.checked.set(e,i=new Set),i.has(t)?i.delete(t):i.add(t),this.emit()}moveChecked(e,t){const i=this.checked.get(e);i&&(this.checked.delete(e),this.checked.set(t,i))}},ii=e=>({label:Oe("undo"),run:e}),si=e=>({label:Oe("retry"),run:e}),ni=(e,t)=>({label:Oe("tags_title"),run:()=>ti.openSheet({kind:"tags",id:e,title:t})}),ai=(e,t)=>Ze(t,e),oi=e=>{const t=Qt.today;return e===t||e===Ye(t,1)?ot(e,t):e>t&&e<=Ye(t,6)?it(e):at(e)};function ri(e,t,i=null){const s=!(e.saved??Qt.isSaved(e.ref)),n=Qt.planAdd(e,t,i);ti.say(Oe(s?"planned_kept":"planned",{day:oi(t)}),ii(async()=>{const e=await n;if(!e.ok)return;const i=await Qt.planRemove({id:e.value.id,date:t});if(!i.ok)return void ti.fail(ai("remove_failed",i.failure));if(!s||!e.value.created)return;const a=await Qt.setSaved(wt(e.value.id),!1);a.ok||ti.fail(ai("unsave_failed",a.failure))})),n.then(s=>{s.ok||ti.fail(ai("plan_failed",s.failure),si(()=>ri(e,t,i)))})}function li(e,t,i,s=!1){if(t===i)return;if(Qt.entry({id:e.id,date:i}))return void ti.fail(Oe("err_already_planned"));const n=Qt.planMove(e.id,t,i);ti.say(Oe("moved",{day:at(i)}),s?void 0:ii(()=>li(e,i,t,!0))),n.then(t=>{if(!t.ok)if("plan_entry_lost"===t.failure.code){const t={ref:wt(e.id),title:e.name,photo:e.photo,servings:e.servings};ti.fail(Oe("move_lost"),{label:Oe("plan_again"),run:()=>ti.openSheet({kind:"plan",dish:t})})}else ti.fail("not_found"===t.failure.code?Oe("move_gone"):ai("move_failed",t.failure))})}function di(e){return e.length?Qt.planToList(e).then(t=>{if(!t.ok)return void ti.fail(ai("listed_failed",t.failure),si(()=>di(e)));const{done:i,failed:s}=t.value;if(!s.length)return void ti.say(Be("listed",i.length));const n=si(()=>di(s.map(({id:e,date:t})=>({id:e,date:t}))));if(!i.length)return void ti.fail(ai("listed_failed",s[0].failure),n);const a=1===s.length?Qt.entry(s[0])?.name:void 0,o={done:i.length,total:e.length};ti.fail(a?Oe("listed_part_named",{...o,name:kt(a)}):Be("listed_part",s.length,o),n)}):Promise.resolve()}function hi(e,t=""){const i=Qt.isSaved(e),s=Qt.setSaved(e,!i),n=ii(async()=>{const e=await s;if(!e.ok)return;const t=await Qt.setSaved(e.value.ref,i);t.ok||ti.fail(ai(i?"save_failed":"unsave_failed",t.failure))}),a=ti.say(Oe(i?"unsaved":"saved"),n);s.then(e=>{if(!e.ok)return void ti.fail(ai(i?"unsave_failed":"save_failed",e.failure));const{ref:s,tags:n}=e.value;!i&&n&&"own"===s.kind&&ti.amend(a,n.length?Oe("saved_tags",{tags:n.join(", ")}):Oe("saved_no_tags"),ni(s.id,t))})}function ci(e,t,i){const s=Qt.setTags(e,t);ti.say(Oe("tags_saved"),ii(async()=>{if(!(await s).ok)return;const t=await Qt.setTags(e,i);t.ok||ti.fail(ai("tags_failed",t.failure))})),s.then(s=>{s.ok||ti.fail(ai("tags_failed",s.failure),si(()=>ci(e,t,i)))})}const pi=e=>e.length<2?e[0]??"":`${e.slice(0,-1).join(", ")} ${Oe("and_word")} ${e[e.length-1]}`;function ui(e,t){const i=[...new Set(e.filter(e=>"source_blocked"===e.code).map(e=>t(e.source)||e.source))],s=[...new Set(e.filter(e=>"source_blocked"!==e.code).map(e=>t(e.source)||e.source))],n=[s.length?Be("site_down",s.length,{sites:pi(s)}):"",i.length?Be("site_blocked",i.length,{sites:pi(i)}):""].filter(Boolean);return n.length?`${n.join(", ")}.`:""}async function fi(e,t){const i=await Qt.recipeToList(e,t);if(!i.ok)return void ti.fail(ai("listed_failed",i.failure),si(()=>fi(e,t)));const{added:s,kept:n}=i.value,a=s>0?Be("items_listed",s):Oe("items_listed_none");ti.say(n?`${a}. ${Oe("kept_too")}`:a)}let gi=class extends de{constructor(){super(...arguments),this.value=3,this.min=1,this.max=99,this.label="",this.unit=""}static{this.styles=[Me,o`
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
    `]}set(e){const t=Math.min(this.max,Math.max(this.min,e));t!==this.value&&(this.value=t,this.dispatchEvent(new CustomEvent("change",{detail:t})))}render(){return H`<div class="stepper" role="group" aria-label=${this.label||Oe("servings_label")}>
      <button aria-label=${Oe("servings_less")} ?disabled=${this.value<=this.min} @click=${()=>this.set(this.value-1)}>${Re("minus")}</button>
      <output aria-live="polite">${this.value}${this.unit?H` ${this.unit}`:Z}</output>
      <button aria-label=${Oe("servings_more")} ?disabled=${this.value>=this.max} @click=${()=>this.set(this.value+1)}>${Re("plus")}</button>
    </div>`}};e([fe({type:Number})],gi.prototype,"value",void 0),e([fe({type:Number})],gi.prototype,"min",void 0),e([fe({type:Number})],gi.prototype,"max",void 0),e([fe()],gi.prototype,"label",void 0),e([fe()],gi.prototype,"unit",void 0),gi=e([ce("efa-stepper")],gi);let mi=class extends de{constructor(){super(),this.options=[],this.value="",this.label="",this.fit=!1,this.scrolling=!1,this.ground=!1,this.panel=null,new ei(this,ti)}updated(){this.scrolling&&this.reveal();for(const e of this.renderRoot.querySelectorAll("[role=tab]")){if(!("ariaControlsElements"in e))return;e.ariaControlsElements="true"===e.getAttribute("aria-selected")&&this.panel?[this.panel]:null}}static{this.styles=[Me,Fe,o`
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
    `]}reveal(){const e=this.renderRoot.querySelector(".tabs"),t=e?.querySelector(".tab.on");if(!e||!t)return;const i=e.getBoundingClientRect(),s=t.getBoundingClientRect();s.left<i.left+16?e.scrollLeft-=i.left+16-s.left:s.right>i.right-16&&(e.scrollLeft+=s.right-(i.right-16))}pick(e){e!==this.value&&(this.value=e,this.dispatchEvent(new CustomEvent("change",{detail:e})))}onKey(e){const t=this.options.length,i=this.options.findIndex(e=>e.value===this.value);let s=i;if("ArrowRight"===e.key)s=(i+1)%t;else if("ArrowLeft"===e.key)s=(i-1+t)%t;else if("Home"===e.key)s=0;else{if("End"!==e.key)return;s=t-1}e.preventDefault(),this.pick(this.options[s].value),this.updateComplete.then(()=>this.renderRoot.querySelector('[aria-selected="true"]')?.focus())}render(){const e=!this.scrolling&&this.options.some(e=>e.sub);return H`<div class="${ti.layout} ${this.fit?"fit":""} ${this.scrolling?"scroll":""} ${this.ground?"ground":""}">
      <div class="tabs ${e?"two":""}">
        <div role="tablist" aria-label=${this.label} @keydown=${this.onKey}>
          ${this.options.map(e=>{const t=e.value===this.value;return H`<button role="tab" class="tab ${t?"on":""}" aria-selected=${t?"true":"false"} tabindex=${t?"0":"-1"} @click=${()=>this.pick(e.value)}>
              <span>${e.label}</span> ${e.sub?H`<span class="sub">${e.sub}</span>`:Z}
            </button>`})}
        </div>
        <slot></slot>
      </div>
    </div>`}};e([fe({attribute:!1})],mi.prototype,"options",void 0),e([fe()],mi.prototype,"value",void 0),e([fe()],mi.prototype,"label",void 0),e([fe({type:Boolean})],mi.prototype,"fit",void 0),e([fe({type:Boolean})],mi.prototype,"scrolling",void 0),e([fe({type:Boolean})],mi.prototype,"ground",void 0),e([fe({attribute:!1})],mi.prototype,"panel",void 0),mi=e([ce("efa-tabs")],mi);const bi=o`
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
`;let vi=class extends de{constructor(){super(),this.recipe=0,this.date="",new ei(this,Qt)}static{this.styles=[Me,De,bi]}disconnectedCallback(){super.disconnectedCallback(),Qt.flushPlanServings()}updated(){Qt.entry({id:this.recipe,date:this.date})||ti.closeSheet()}render(){const e={id:this.recipe,date:this.date},t=Qt.entry(e);if(!t)return H``;const i=Qt.day(this.date).note,s=this.date;return H`
      ${null===t.servings?Z:H`<div class="line">
            <span>${Oe("servings_label")}</span>
            <efa-stepper
              .value=${t.servings}
              .min=${1}
              .max=${99}
              @change=${i=>{const s=t.onList;Qt.setPlanServings(e,i.detail,e=>{e?ti.fail(ai("entry_servings_failed",e)):s&&ti.say(Oe("entry_servings_listed"))})}}
            ></efa-stepper>
          </div>`}
      <button class="act" @click=${()=>ti.openSheet({kind:"plan",dish:{ref:wt(t.id),title:t.name,photo:t.photo,servings:t.servings},move:e})}>${Re("move")} ${Oe("entry_move")}</button>
      <button class="act" @click=${()=>ti.openSheet({kind:"note",date:s})}>${Re("note")} ${Oe(i?"note_change":"entry_note")}</button>
      <button class="act" @click=${()=>ti.openSheet({kind:"pick",date:s})}>${Re("plus")} ${Oe("entry_more_dish")}</button>
      <button
        class="act danger"
        @click=${()=>{Qt.flushPlanServings(),ti.closeSheet(),function(e,t){const i=Qt.holdRemove(e.id,t);ti.say(Oe("removed"),ii(i.cancel),()=>{i.commit().then(e=>{e.ok||ti.fail(ai("remove_failed",e.failure))})})}(t,s)}}
      >
        ${Re("trash")} ${Oe("entry_remove")}
      </button>
    `}};e([fe({type:Number})],vi.prototype,"recipe",void 0),e([fe()],vi.prototype,"date",void 0),vi=e([ce("efa-sheet-entry")],vi);const ki=e=>{const t=e.note?`(${e.note})`:"";if(null!==e.amount||e.unit){const n=(i=e.amount,s=e.unit,[null===i?"":ut(i),s?gt(s,i??1):""].filter(Boolean).join(" "));return null===e.amount&&n.length>8?{qty:"",note:[n,t].filter(Boolean).join(" ")}:{qty:n,note:t}}var i,s;const n=bt(e.desc);return{qty:n.qty,note:[n.note,t].filter(Boolean).join(" ")}};let yi=class extends de{constructor(){super(),this.lines=[],this.of="",this.large=!1,this.busy=!1,new ei(this,ti)}static{this.styles=[Me,De,o`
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
    `]}render(){return H`<ul aria-busy=${this.busy?"true":"false"}>
      ${this.lines.map((e,t)=>{const i=`${t}:${e.name}`,s=ti.isChecked(this.of,i),{qty:n,note:a}=ki(e);return H`<li>
          <button role="checkbox" aria-checked=${s?"true":"false"} class=${s?"on":""} @click=${()=>ti.toggleChecked(this.of,i)}>
            <span class="box">${s?Re("check","s"):Z}</span>
            <span class="q">${n}</span>
            <span class="n"
              >${e.name}${a?H` <span class="note">${a}</span>`:Z}${e.roundedFrom?H` <span class="note calc">(${Oe("calculated",{n:mt(e.roundedFrom)})})</span>`:Z}${e.missing?H`<span class="gone">${Oe("missing_mark")}</span>`:Z}</span
            >
          </button>
        </li>`})}
    </ul>`}};e([fe({attribute:!1})],yi.prototype,"lines",void 0),e([fe()],yi.prototype,"of",void 0),e([fe({type:Boolean,reflect:!0})],yi.prototype,"large",void 0),e([fe({type:Boolean,reflect:!0})],yi.prototype,"busy",void 0),yi=e([ce("efa-ingredients")],yi);let _i=class extends de{constructor(){super(),new ei(this,Qt)}static{this.styles=[Me]}render(){const e=Qt.recipe(this.ref);return e.recipe?H`<efa-ingredients large .lines=${e.recipe.ingredients} of=${$t(Qt.resolve(this.ref))} ?busy=${e.busy}></efa-ingredients>`:H``}};e([fe({attribute:!1})],_i.prototype,"ref",void 0),_i=e([ce("efa-sheet-ingredients")],_i);let wi=class extends de{constructor(){super(...arguments),this.leave=()=>{}}static{this.styles=[Me,De,bi]}render(){return H`<div class="stack">
      <button class="btn primary block" @click=${()=>ti.closeSheet()}>${Oe("leave_stay")}</button>
      <button class="btn quiet danger block" @click=${()=>this.leave()}>${Oe("leave_go")}</button>
    </div>`}};e([fe({attribute:!1})],wi.prototype,"leave",void 0),wi=e([ce("efa-sheet-leave")],wi);const xi={source_error:"err_source",source_blocked:"err_blocked",not_found:"link_no_recipe",invalid_format:"link_invalid"},$i=e=>xi[e.code]?Oe(xi[e.code]):Ze(e,"link_keep_failed");let Si=class extends de{constructor(){super(...arguments),this.busy=!1,this.error=""}static{this.styles=[Me,De,bi,o`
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
    `]}firstUpdated(){setTimeout(()=>this.input?.focus(),0)}async fetch(e){if(e.preventDefault(),this.busy)return;const t=this.input.value.trim(),i=/^[a-z][a-z0-9+.-]*:/i.test(s=t)||!/^[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/.test(s)?s:`https://${s}`;var s;if(this.error=t?yt(i)?"":Oe("link_invalid"):Oe("link_empty"),this.error)return void this.input.focus();this.busy=!0;const n=await Qt.keepLink(i);this.busy=!1;const a=this.isConnected&&"link"===ti.sheet?.kind;if(!n.ok)return void(a?(this.error=$i(n.failure),this.updateComplete.then(()=>this.input?.focus())):ti.fail($i(n.failure)));const o=Qt.recipe(wt(n.value.id)).recipe?.title??Qt.cook(n.value.id)?.name??"";a&&(ti.closeSheet(),Ft.go({name:"rezept",ref:wt(n.value.id)})),function(e,t){const i=e.created?e.tags.length?Oe("link_saved",{tags:e.tags.join(", ")}):Oe("link_saved_none"):Oe("link_known"),s=e.created?ii(async()=>{const t=await Qt.undoLink(e.key,e.id);t.ok?ti.say(Oe("link_undone")):ti.fail(ai("link_undo_failed",t.failure))}):void 0;ti.say(i,s,void 0,ni(e.id,t))}(n.value,o)}render(){return H`<form novalidate @submit=${this.fetch}>
      <label class="sec" for="link-url">${Oe("link_sec")}</label>
      <label class="input ${this.error?"bad":""}" for="link-url">
        ${Re("link")}
        <input
          id="link-url"
          type="url"
          inputmode="url"
          placeholder=${Oe("link_placeholder")}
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
      ${this.error?H`<p class="error" id="link-error" role="alert">${Re("x","s")}<span>${this.error}</span></p>`:Z}
      <div class="stack">
        <button class="btn primary block" type="submit" ?disabled=${this.busy}>${this.busy?Oe("link_busy"):Oe("link_go")}</button>
        <p class="hint">${Oe("link_hint")}</p>
      </div>
      <button
        type="button"
        class="act own"
        ?disabled=${this.busy}
        @click=${()=>{ti.closeSheet(),Ft.go({name:"neu"})}}
      >
        ${Re("note")}
        <span class="txt"><span class="t">${Oe("write_own")}</span><span class="meta">${Oe("write_own_hint")}</span></span>
        ${Re("right")}
      </button>
    </form>`}};var zi;e([ge()],Si.prototype,"busy",void 0),e([ge()],Si.prototype,"error",void 0),e([me("input")],Si.prototype,"input",void 0),Si=e([ce("efa-sheet-link")],Si);const Ai=120,Ti=e=>[...e].length;let Ci=class extends de{static{zi=this}constructor(){super(),this.date="",this.text=null,this.busy=!1,this.error="",new ei(this,Qt)}static{this.styles=[Me,De,bi,o`
      .count {
        text-align: right;
        font-size: 14px;
        color: var(--ef-ink-2);
        margin-top: 6px;
        font-variant-numeric: tabular-nums;
      }
    `]}firstUpdated(){queueMicrotask(()=>this.input?.focus())}get had(){return Qt.day(this.date).note}get open(){const e=ti.sheet;return this.isConnected&&"note"===e?.kind&&e.date===this.date}async write(e,t){if(this.busy)return;this.busy=!0,this.error="";const i=this.date,s=await Qt.planNote(i,e);this.busy=!1,s.ok?(this.open&&ti.closeSheet(),zi.told(i,e,t)):this.open?this.error=ai("note_failed",s.failure):ti.fail(ai("note_failed",s.failure),{label:Oe("retry"),run:()=>zi.send(i,e,t)})}static async send(e,t,i){const s=await Qt.planNote(e,t);s.ok?zi.told(e,t,i):ti.fail(ai("note_failed",s.failure),{label:Oe("retry"),run:()=>zi.send(e,t,i)})}static told(e,t,i){t?ti.say(Oe("note_saved")):ti.say(Oe("note_deleted"),{label:Oe("undo"),run:async()=>{const t=await Qt.planNote(e,i);t.ok?ti.say(Oe("note_saved")):ti.fail(ai("note_failed",t.failure))}})}save(e){e.preventDefault();const t=this.had,i=(e=>e.replace(/[\u0000-\u001f\u007f\u0085\u2028\u2029]/g," ").replace(/\s+/g," ").trim())(this.text??t);i===t?ti.closeSheet():Ti(i)<=Ai&&this.write(i,t)}render(){const e=this.had,t=this.text??e;return H`<form @submit=${this.save}>
      <label class="input ${this.error?"bad":""}">
        <input
          id="note-text"
          type="text"
          placeholder=${Oe("note_placeholder")}
          aria-label=${Oe("note_word")}
          aria-describedby=${this.error?"note-error":Z}
          autocomplete="off"
          enterkeyhint="done"
          ?disabled=${this.busy}
          .value=${t}
          @input=${e=>{const t=e.target,i=[...t.value];i.length>Ai&&(t.value=i.slice(0,Ai).join("")),this.text=t.value,this.error=""}}
        />
      </label>
      ${this.error?H`<p class="error" id="note-error" role="alert">${Re("x","s")}<span>${this.error}</span></p>`:Z}
      <p class="count">${Oe("note_count",{n:Ti(t),max:Ai})}</p>
      <div class="stack">
        <button class="btn primary block" type="submit" ?disabled=${this.busy}>${this.busy?Oe("saving"):Oe("save")}</button>
        ${e?H`<button class="btn quiet danger block" type="button" ?disabled=${this.busy} @click=${()=>this.write("",e)}>${Oe("note_delete")}</button>`:Z}
      </div>
    </form>`}};e([fe()],Ci.prototype,"date",void 0),e([ge()],Ci.prototype,"text",void 0),e([ge()],Ci.prototype,"busy",void 0),e([ge()],Ci.prototype,"error",void 0),e([me("input")],Ci.prototype,"input",void 0),Ci=zi=e([ce("efa-sheet-note")],Ci);const Ei=(e,t,i)=>H`<div class="card msg" role="alert">
    <h2 class="t2">${Ze(e,t)}</h2>
    <button class="btn secondary" @click=${i}>${Oe("retry")}</button>
  </div>`,Ri=()=>H`<span class="sr" role="status">${Oe("loading")}</span>`,Mi=new Set;let Di=!1;const Fi=new Set([..."und oder mit ohne in im auf an am aus von vom zu zum zur für dazu nach bei".split(" "),..."and or with without on of the to for from".split(" "),..."à la al alla e con &".split(" ")]);let Ni=class extends de{constructor(){super(...arguments),this.text="",this.lines=2,this.reserve=!1,this.drop=!1,this.fitted="",this.units=[]}static{this.styles=o`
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
  `}connectedCallback(){super.connectedCallback(),(()=>{if(Di||!document.fonts)return;Di=!0;const e=()=>{for(const e of Mi)e.refit(!0)};document.fonts.addEventListener("loadingdone",e),document.fonts.ready.then(e)})(),Mi.add(this),this.observer=new ResizeObserver(()=>this.refit()),this.observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),Mi.delete(this),this.observer?.disconnect()}updated(){this.style.setProperty("--n",String(this.lines)),this.refit(!0)}refit(e=!1){const t=this.renderRoot.querySelector(".box"),i=this.clientWidth;if(!t||i<=0)return;const s=`${i}|${this.lines}|${this.text}`;if(!e&&s===this.fitted)return;this.fitted=s;const n=[...t.querySelectorAll(".w")],a=e=>(n.forEach((t,i)=>{t.hidden=i>=e,t.classList.toggle("last",e<n.length&&i===e-1)}),this.scrollHeight<=this.clientHeight+1);if(a(n.length))return;let o=1,r=n.length-1;for(;o<r;){const e=Math.ceil((o+r)/2);a(e)?o=e:r=e-1}for(;o>1&&Fi.has(this.units[o-1]?.core.toLowerCase()??"");)o-=1;o=Math.min(o,n.length),a(o)||(this.drop?a(0):n[o-1]?.classList.remove("last"))}render(){return this.units=(e=>{const t=[];return e.split(/\s+/).filter(Boolean).forEach((e,i)=>{(e.match(/[^-]+-*|-+/g)??[e]).forEach((e,s)=>{const n=/^(.+?)([-,;:]+)$/.exec(e);t.push({core:n?n[1]:e,tail:n?n[2]:"",space:i>0&&0===s})})}),t})(this.text),H`<span class="sr">${this.text}</span><span class="box" aria-hidden="true">${this.units.map(e=>H`${e.space?" ":""}<span class="w">${e.core}${e.tail?H`<span class="p">${e.tail}</span>`:""}</span>`)}</span>`}};e([fe()],Ni.prototype,"text",void 0),e([fe({type:Number})],Ni.prototype,"lines",void 0),e([fe({type:Boolean,reflect:!0})],Ni.prototype,"reserve",void 0),e([fe({type:Boolean})],Ni.prototype,"drop",void 0),Ni=e([ce("efa-clamp")],Ni);let qi=class extends de{constructor(){super(...arguments),this.photo=null,this.ratio="4 / 3",this.label="",this.sizes="100vw",this.eager=!1,this.broken=!1}static{this.styles=[Me,o`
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
    `]}willUpdate(e){e.has("photo")&&e.get("photo")?.small!==this.photo?.small&&(this.broken=!1)}render(){const e=this.broken?null:this.photo,t="fill"===this.ratio;return H`<div class="box ${t?"fill":""}" style="${t?"":`aspect-ratio:${this.ratio};`}${e?.color?`background:${e.color}`:""}">
      ${e?H`<img
            src=${e.small}
            srcset=${e.large===e.small?Z:`${e.small} 480w, ${e.large} 1200w`}
            sizes=${this.sizes}
            alt=""
            draggable="false"
            loading=${this.eager?"eager":"lazy"}
            decoding="async"
            @error=${()=>this.broken=!0}
          />`:H`<div class="none" aria-hidden="true"><span>${this.label.trim().charAt(0).toUpperCase()}</span></div>`}
    </div>`}};e([fe({attribute:!1})],qi.prototype,"photo",void 0),e([fe()],qi.prototype,"ratio",void 0),e([fe()],qi.prototype,"label",void 0),e([fe()],qi.prototype,"sizes",void 0),e([fe({type:Boolean})],qi.prototype,"eager",void 0),e([ge()],qi.prototype,"broken",void 0),qi=e([ce("efa-photo")],qi);let Pi=class extends de{constructor(){super(),this.date="",this.q="",this.web=null,this.webFailure=null,this.limit=40,this.seq=0,this.timer=0,new ei(this,Qt)}static{this.styles=[Me,De,bi,o`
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
    `]}connectedCallback(){super.connectedCallback(),Qt.wantCookbook(),Qt.needIdeas(),Qt.needSources()}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.timer),this.seq+=1}onInput(e){this.q=e.target.value,this.limit=40,this.search(700)}search(e){this.web=null,this.webFailure=null,window.clearTimeout(this.timer);const t=++this.seq,i=this.q.trim();i.length<3||!Qt.canSearch||(this.timer=window.setTimeout(async()=>{try{const e=await Qt.api.search(i);if(t!==this.seq)return;Qt.noteHits(e.hits??[]),this.web=e}catch(e){t===this.seq&&(this.webFailure=We(e))}},e))}pick(e){ti.closeSheet(),ri(e,this.date)}row(e,t,i){const{title:s}=vt(e.title),n=[lt(t),i].filter(Boolean).join(" · ");return H`<li>
      <button class="row" @click=${()=>this.pick(e)}>
        <efa-photo class="thumb" .photo=${e.photo} ratio="1 / 1" sizes="60px" label=${e.title}></efa-photo>
        <span class="txt"><span class="t"><efa-clamp .lines=${2} .text=${s}></efa-clamp></span>${n?H`<span class="meta">${n}</span>`:Z}</span>
        ${Re("plus")}
      </button>
    </li>`}ownRow(e){return this.row({ref:wt(e.id),title:e.name,photo:e.photo,servings:null},e.minutes,e.tags[0]??Oe("cookbook"))}hitRow(e){const t=e.favorite?Oe("cookbook"):Qt.sourceName(e.source)||_t(e.url);return this.row({ref:xt(e.key),title:e.title,photo:Ht(e),servings:null,saved:e.favorite||void 0},e.total_time,t)}idea(e){const{title:t}=vt(e.title);return H`<button class="idea" @click=${()=>this.pick({ref:e.ref,title:e.title,photo:e.photo,servings:e.servings})}>
      <efa-photo .photo=${e.photo} ratio="4 / 3" sizes="148px" label=${e.title}></efa-photo>
      <span class="t"><efa-clamp reserve .lines=${2} .text=${t}></efa-clamp></span>
      <span class="meta">${lt(e.minutes)}</span>
    </button>`}waitingRows(){return H`${Ri()}
      <div class="skel rowlike" aria-hidden="true"></div>
      <div class="skel rowlike" aria-hidden="true"></div>`}cookbook(e){if(e.length)return H`<ul class="rows">${e.slice(0,this.limit).map(e=>this.ownRow(e))}</ul>
        ${e.length>this.limit?H`<button class="btn quiet more" @click=${()=>this.limit+=40}>${Oe("pick_more")}</button>`:Z}`;const t=Qt.cookbookState;return"ready"===t?H`<p class="hint">${Oe("pick_cookbook_empty")}</p>`:"error"===t?H`<div class="said" role="alert">
        <p class="hint">${Oe("pick_cookbook_failed")}</p>
        <button class="btn secondary small" @click=${()=>Qt.wantCookbook()}>${Oe("retry")}</button>
      </div>`:this.waitingRows()}fromWeb(e){if(!Qt.canSearch)return H`<p class="hint">${Oe("pick_no_sites")}</p>`;if(this.webFailure)return H`<div class="said" role="alert">
        <p class="hint">${Oe("pick_web_failed")}</p>
        <button class="btn secondary small" @click=${()=>this.search(0)}>${Oe("retry")}</button>
      </div>`;if(this.q.trim().length<3)return H``;if(!this.web)return this.waitingRows();const t=new Set(e.map(e=>e.source).filter(Boolean)),i=(this.web.hits??[]).filter(e=>!t.has(e.url)),s=ui(this.web.errors??[],e=>Qt.sourceName(e)),n=s?H`<p class="meta site">${s}</p>`:Z;return H`${i.length?H`<ul class="rows">${i.map(e=>this.hitRow(e))}</ul>`:s?Z:H`<p class="hint">${Oe("pick_web_none")}</p>`}${n}`}ideas(){const e=Qt.ideasState,t=Qt.ideas.slice(0,5);return"ready"!==e||t.length?"error"===e?Z:H`<h3 class="sec">${Oe("pick_ideas")}</h3>
      ${"ready"===e?H`<div class="ideas">${t.map(e=>this.idea(e))}</div>`:H`${Ri()}
            <div class="ideas" aria-hidden="true">${Array.from({length:3},()=>H`<div class="skel"></div>`)}</div>`}`:Z}render(){const e=this.q.trim(),t=e?Qt.find(e):Qt.saved,i=e.length>=3||!Qt.canSearch||this.webFailure;return H`
      <label class="input">
        ${Re("search")}
        <input
          type="search"
          id="pick-search"
          placeholder=${Oe("search")}
          aria-label=${Oe("search_label")}
          enterkeyhint="search"
          autocomplete="off"
          .value=${this.q}
          @input=${this.onInput}
          @keydown=${e=>{"Enter"!==e.key||this.web||this.search(0)}}
        />
        ${this.q?H`<button
              class="icon-btn"
              aria-label=${Oe("search_clear")}
              @click=${()=>{this.q="",this.search(0)}}
            >
              ${Re("x")}
            </button>`:Z}
      </label>
      ${e?H`
            ${t.length?H`<h3 class="sec">${Oe("pick_in_cookbook")}</h3>${this.cookbook(t)}`:Z}
            ${i?H`<h3 class="sec">${Oe("pick_web")}</h3>${this.fromWeb(t.slice(0,this.limit))}`:t.length?Z:H`<p class="hint none">${Oe("pick_none")}</p>`}
          `:H`
            ${this.ideas()}
            <h3 class="sec">${Oe("cookbook")}</h3>
            ${this.cookbook(t)}
          `}
    `}};e([fe()],Pi.prototype,"date",void 0),e([ge()],Pi.prototype,"q",void 0),e([ge()],Pi.prototype,"web",void 0),e([ge()],Pi.prototype,"webFailure",void 0),e([ge()],Pi.prototype,"limit",void 0),Pi=e([ce("efa-sheet-pick")],Pi);let Ui=class extends de{constructor(){super(),this.from=null,this.servings=0,this.other="",this.wrong="",new ei(this,Qt)}static{this.styles=[Me,De,bi,o`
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
    `]}updated(){this.wrong&&this.renderRoot.querySelector(".error")?.scrollIntoView({block:"nearest"})}choose(e){const t=this.from;if(t){const i=Qt.entry(t);return ti.closeSheet(),void(i&&li(i,t.date,e))}ti.closeSheet(),ri(this.dish,e,this.servings||null)}submit(e){e.preventDefault();const t=this.other;(e=>{const t=/^(\d{4})-(\d{2})-(\d{2})$/.exec(e);return!!t&&Number(t[1])>=2e3&&Number(t[1])<=2100&&Ge(Je(e))===e})(t)?t===this.from?.date||this.from&&Qt.entry({id:this.from.id,date:t})?this.wrong="same":this.choose(t):this.wrong="invalid"}day(e,t){const i=Qt.day(e),s=Qt.today,n=null!==t&&i.entries.some(e=>e.id===t),a=this.from?.date===e,o=!i.entries.length&&!i.note,r=a?Oe("here_now"):n?Oe("planned_lc"):i.entries.length?H`<efa-clamp .lines=${1} .text=${kt(i.entries[0].name)}></efa-clamp>`:i.note?H`<efa-clamp .lines=${1} .text=${i.note}></efa-clamp>`:Oe("free_lc");return H`<button class="day ${o?"free":""} ${e===s?"now":""}" ?disabled=${n||a} @click=${()=>this.choose(e)}>
      <span class="dn">${e===s?Oe("today"):st(e)} <span>${nt(e)}</span></span>
      <span class="what">${r}</span>
    </button>`}render(){const e=Qt.resolve(this.dish.ref),t="own"===e.kind?e.id:null,i=Qt.today,s=Qt.thisMonday,n=Qe(s).filter(e=>e>=i),a=Qe(Ye(s,7)),o=this.dish.servings??(null!==t?ht(Qt.cook(t)?.yields,Qt.defaultServings):null);return H`
      ${this.from||null===o?Z:H`<div class="line">
            <span>${Oe("servings_label")}</span>
            <efa-stepper .value=${this.servings||o} .min=${1} .max=${99} @change=${e=>this.servings=e.detail}></efa-stepper>
          </div>`}
      <h3 class="sec">${Oe("week_this")}</h3>
      <div class="days">${n.map(e=>this.day(e,t))}</div>
      <h3 class="sec">${Oe("next_week")}</h3>
      <div class="days">${a.map(e=>this.day(e,t))}</div>
      ${this.from?H`<h3 class="sec">${Oe("other_date")}</h3>
            <form class="date" novalidate @submit=${this.submit}>
              <label class="input ${this.wrong?"bad":""}">
                ${Re("calendar")}
                <input
                  id="move-date"
                  type="date"
                  min="2000-01-01"
                  max="2100-12-31"
                  aria-label=${Oe("date_label")}
                  aria-invalid=${this.wrong?"true":"false"}
                  aria-describedby=${this.wrong?"move-date-error":Z}
                  .value=${this.other}
                  @input=${e=>{this.other=e.target.value,this.wrong=""}}
                />
              </label>
              <button class="btn secondary" type="submit">${Oe("move_go")}</button>
            </form>
            ${this.wrong?H`<p class="error" id="move-date-error" role="alert">${Re("x","s")}<span>${Oe("same"===this.wrong?"date_same":"date_invalid")}</span></p>`:Z}`:Z}
    `}};e([fe({attribute:!1})],Ui.prototype,"dish",void 0),e([fe({attribute:!1})],Ui.prototype,"from",void 0),e([ge()],Ui.prototype,"servings",void 0),e([ge()],Ui.prototype,"other",void 0),e([ge()],Ui.prototype,"wrong",void 0),Ui=e([ce("efa-sheet-plan")],Ui);let Li=class extends de{constructor(){super(),this.recipe=0,this.heading="",new ei(this,Qt)}static{this.styles=[Me,De,bi]}render(){const e=this.recipe,t=Qt.isSaved(wt(e));return H`
      <button
        class="act"
        @click=${()=>{ti.closeSheet(),Ft.go({name:"aendern",id:e})}}
      >
        ${Re("note")} ${Oe("menu_edit")}
      </button>
      <button class="act" @click=${()=>ti.openSheet({kind:"tags",id:e,title:this.heading})}>${Re("tag")} ${Oe("menu_tags")}</button>
      <button
        class="act"
        @click=${()=>{ti.closeSheet(),function(e,t){const i=Qt.setSaved(wt(e),!t);ti.say(Oe(t?"hidden_done":"saved"),ii(async()=>{if(!(await i).ok)return;const s=await Qt.setSaved(wt(e),t);s.ok||ti.fail(ai(t?"save_failed":"hide_failed",s.failure))})),i.then(e=>{e.ok||ti.fail(ai(t?"hide_failed":"save_failed",e.failure))})}(e,t)}}
      >
        ${Re(t?"hide":"heart")} ${Oe(t?"menu_hide":"menu_unhide")}
      </button>
    `}};e([fe({type:Number})],Li.prototype,"recipe",void 0),e([fe()],Li.prototype,"heading",void 0),Li=e([ce("efa-sheet-recipe")],Li);const Ii=(e,t)=>e.toLocaleLowerCase()===t.toLocaleLowerCase();let Oi=class extends de{constructor(){super(),this.recipe=0,this.chosen=null,this.added=[],this.error="",new ei(this,Qt)}static{this.styles=[Me,De,bi,o`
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
    `]}connectedCallback(){super.connectedCallback(),Qt.needTags()}get had(){return Qt.cook(this.recipe)?.tags??Qt.recipe(wt(this.recipe)).recipe?.tags??[]}toggle(e){const t=this.chosen??this.had,i=t.some(t=>Ii(t,e));!i&&t.length>=30?this.error=Oe("tags_too_many",{max:30}):(this.error="",this.chosen=i?t.filter(t=>!Ii(t,e)):[...t,e])}addOwn(){const e=(e=>e.replace(/\s+/g," ").trim())(this.input.value);if(!e)return void this.input.focus();if([...e].length>64)return this.error=Oe("tags_too_long",{max:64}),void this.input.focus();const t=[...Qt.allTags,...this.added].find(t=>Ii(t,e)),i=t??e;t||(this.added=[...this.added,i]);(this.chosen??this.had).some(e=>Ii(e,i))||this.toggle(i),this.error||(this.input.value=""),this.input.focus()}save(e){e.preventDefault();const t=this.had,i=this.chosen??t;ti.closeSheet();const s=i.length===t.length&&i.every(e=>t.some(t=>Ii(e,t)));s||ci(this.recipe,i,t)}render(){const e=this.chosen??this.had,t=Qt.order([...new Set([...Qt.allTags,...this.had,...this.added])]),i=Qt.tagsSettled||t.length?t.length?H`<ul class="rows">
            ${t.map(t=>{const i=e.some(e=>Ii(e,t));return H`<li>
                <button type="button" class="tick ${i?"on":""}" role="checkbox" aria-checked=${i?"true":"false"} @click=${()=>this.toggle(t)}>
                  <span class="box">${i?Re("check","s"):Z}</span><span class="name">${t}</span>
                </button>
              </li>`})}
          </ul>`:H`<p class="hint">${Oe("tags_none")}</p>`:H`${Ri()}<div class="skel" style="height: 168px" aria-hidden="true"></div>`;return H`<form @submit=${this.save}>
      ${i}
      <h3 class="sec">${Oe("tags_own")}</h3>
      <div class="own">
        <label class="input ${this.error?"bad":""}">
          <input
            id="tag-new"
            type="text"
            placeholder=${Oe("tags_own_placeholder")}
            aria-label=${Oe("tags_own")}
            aria-describedby=${this.error?"tags-error":Z}
            autocomplete="off"
            enterkeyhint="done"
            @keydown=${e=>{"Enter"===e.key&&(e.preventDefault(),this.addOwn())}}
            @input=${()=>this.error=""}
          />
        </label>
        <button type="button" class="icon-btn add" aria-label=${Oe("tags_add")} @click=${()=>this.addOwn()}>${Re("plus")}</button>
      </div>
      ${this.error?H`<p class="error" id="tags-error" role="alert">${Re("x","s")}<span>${this.error}</span></p>`:Z}
      <div class="stack">
        <button class="btn primary block" type="submit">${Oe("save")}</button>
      </div>
    </form>`}};e([fe({type:Number})],Oi.prototype,"recipe",void 0),e([ge()],Oi.prototype,"chosen",void 0),e([ge()],Oi.prototype,"added",void 0),e([ge()],Oi.prototype,"error",void 0),e([me("#tag-new")],Oi.prototype,"input",void 0),Oi=e([ce("efa-sheet-tags")],Oi);let Bi=class extends de{constructor(){super(),this.step=-1,this.lock=null,this.startX=0,this.synced=!1,this.onVisible=()=>{"visible"===document.visibilityState&&this.awake()},this.onKey=e=>{ti.sheet||("ArrowRight"===e.key&&this.move(1),"ArrowLeft"===e.key&&this.move(-1))},new ei(this,Qt,ti)}static{this.styles=[Me,De,Fe,o`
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
    `]}connectedCallback(){super.connectedCallback(),this.awake(),document.addEventListener("visibilitychange",this.onVisible),window.addEventListener("keydown",this.onKey);const e=Ft.previous,t=null!==e&&(e===Ct({name:"rezept",ref:this.ref})||e===Ct({name:"rezept",ref:Qt.resolve(this.ref)}));this.synced=t||"ready"===Qt.planState,Qt.wantRecipe(this.ref,t?null:Qt.plannedServings(this.ref),t)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this.onVisible),window.removeEventListener("keydown",this.onKey),this.lock?.release().catch(()=>{}),this.lock=null}updated(){if(this.synced||"ready"!==Qt.planState)return;this.synced=!0;const e=Qt.plannedServings(this.ref);null!==e&&Qt.wantRecipe(this.ref,e)}async awake(){try{const e=navigator.wakeLock,t=await(e?.request("screen"))??null;if(!this.isConnected)return void t?.release().catch(()=>{});this.lock=t}catch{this.lock=null}}get first(){return"phone"===ti.layout?0:1}get current(){return Math.max(this.first,this.step)}move(e){const t=Qt.recipe(this.ref).recipe?.steps.length??0;this.step=Math.min(t,Math.max(this.first,this.current+e))}leave(e){Ft.back({name:"start"}),e&&ti.say(Oe("cook_enjoy"))}frame(e){return H`<div class="cook ${ti.layout}">
      <header class="field">
        <div class="top-row"><button class="icon-btn" aria-label=${Oe("cook_end")} @click=${()=>this.leave(!1)}>${Re("x")}</button></div>
        <div class="ticks"></div>
      </header>
      <main><section class="stage">${e}</section></main>
    </div>`}render(){const e=Qt.recipe(this.ref),t=e.recipe;if(!t){if("error"===e.state){const t="not_found"===e.failure?.code;return this.frame(H`<div class="said" role="alert">
            <h2 class="t1">${t?Oe("recipe_gone"):Ze(e.failure,"recipe_failed")}</h2>
            ${t?Z:H`<button class="btn secondary" @click=${()=>Qt.wantRecipe(this.ref,Qt.plannedServings(this.ref))}>${Oe("retry")}</button>`}
          </div>`)}return this.frame(H`${Ri()}
        <div aria-hidden="true">
          <div class="skel plate"></div>
          <div class="skel plate line"></div>
          <div class="skel plate line"></div>
        </div>`)}const i="phone"===ti.layout,s=t.steps.length,n=Math.min(s,this.current),a=e.servings,o=$t(Qt.resolve(this.ref)),{title:r}=vt(t.title),l=H`<efa-ingredients large .lines=${t.ingredients} of=${o} ?busy=${e.busy}></efa-ingredients>`;return H`<div
      class="cook ${ti.layout}"
      @pointerdown=${e=>this.startX=e.clientX}
      @pointerup=${e=>{const t=e.clientX-this.startX;"touch"===e.pointerType&&Math.abs(t)>70&&this.move(t<0?1:-1)}}
    >
      <header class="field">
        <div class="top-row">
          <button class="icon-btn" aria-label=${Oe("cook_end")} @click=${()=>this.leave(!1)}>${Re("x")}</button>
          <h1 class="name"><efa-clamp .lines=${1} .text=${r}></efa-clamp></h1>
          ${i&&n>0?H`<button class="ing-btn" @click=${()=>ti.openSheet({kind:"ingredients",ref:this.ref})}>${Oe("ingredients")}</button>`:Z}
        </div>
        <div
          class="ticks"
          role="progressbar"
          aria-label=${Oe("cook_progress")}
          aria-valuemin="0"
          aria-valuemax=${s}
          aria-valuenow=${n}
          aria-valuetext=${0===n?Oe("ingredients"):Oe("cook_step",{n,total:s})}
        >
          ${t.steps.map((e,t)=>H`<span class="tick ${t+1<n?"done":t+1===n?"on":"todo"}"></span>`)}
        </div>
      </header>
      <main>
        ${i?Z:H`<aside>
              <h2 class="t2">${Oe("ingredients")}</h2>
              <p class="meta">${null!==a?Be("for_servings",a):Z}</p>
              ${l}
            </aside>`}
        <section class="stage" aria-live="polite">
          ${n>0?H`<div>
                <p class="count"><b aria-hidden="true">${n}</b><span class="label" aria-hidden="true">${Oe("cook_of",{total:s})}</span><span class="sr">${Oe("cook_step",{n,total:s})}</span></p>
                <p class="text">${t.steps[n-1]}</p>
              </div>`:i?H`<h2 class="t1 ready">${Oe("cook_ready")}</h2>
                  <p class="meta">${[null!==a?Be("cook_for",a):"",s?"":Oe("cook_no_steps")].filter(Boolean).join(". ")}</p>
                  ${l}`:H`<p class="text">${Oe("cook_no_steps")}</p>`}
        </section>
      </main>
      <footer>
        <button class="btn secondary" ?disabled=${n<=this.first} @click=${()=>this.move(-1)}>${Re("back")} ${Oe("back")}</button>
        ${n<s?H`<button class="btn primary" @click=${()=>this.move(1)}>${Oe(0===n?"cook_go":"cook_next")} ${Re("arrow")}</button>`:H`<button class="btn primary" @click=${()=>this.leave(!0)}>${Re("check")} ${Oe("cook_done")}</button>`}
      </footer>
    </div>`}};e([fe({attribute:!1})],Bi.prototype,"ref",void 0),e([ge()],Bi.prototype,"step",void 0),Bi=e([ce("efa-view-cook")],Bi);const ji=(e,t,i)=>{const s=new Map;for(let n=t;n<=i;n++)s.set(e[n],n);return s},Hi=ve(class extends ke{constructor(e){if(super(e),e.type!==be)throw Error("repeat() can only be used in text expressions")}dt(e,t,i){let s;void 0===i?i=t:void 0!==t&&(s=t);const n=[],a=[];let o=0;for(const t of e)n[o]=s?s(t,o):o,a[o]=i(t,o),o++;return{values:a,keys:n}}render(e,t,i){return this.dt(e,t,i).values}update(e,[t,i,s]){const n=(e=>e._$AH)(e),{values:a,keys:o}=this.dt(t,i,s);if(!Array.isArray(n))return this.ut=o,a;const r=this.ut??=[],l=[];let d,h,c=0,p=n.length-1,u=0,f=a.length-1;for(;c<=p&&u<=f;)if(null===n[c])c++;else if(null===n[p])p--;else if(r[c]===o[u])l[u]=$e(n[c],a[u]),c++,u++;else if(r[p]===o[f])l[f]=$e(n[p],a[f]),p--,f--;else if(r[c]===o[f])l[f]=$e(n[c],a[f]),xe(e,l[f+1],n[c]),c++,f--;else if(r[p]===o[u])l[u]=$e(n[p],a[u]),xe(e,n[c],n[p]),p--,u++;else if(void 0===d&&(d=ji(o,u,f),h=ji(r,c,p)),d.has(r[c]))if(d.has(r[p])){const t=h.get(o[u]),i=void 0!==t?n[t]:null;if(null===i){const t=xe(e,n[c]);$e(t,a[u]),l[u]=t}else l[u]=$e(i,a[u]),xe(e,n[c],i),n[t]=null;u++}else Ae(n[p]),p--;else Ae(n[c]),c++;for(;u<=f;){const t=xe(e,l[f+1]);$e(t,a[u]),l[u++]=t}for(;c<=p;){const e=n[c++];null!==e&&Ae(e)}return this.ut=o,ze(e,l),W}}),Ki=128,Wi=2e3,Zi=40,Vi=1e3,Gi=99,Ji=1440,Yi=100,Xi=128,Qi=64,es=30,ts=64;let is=0;const ss=()=>++is,ns=e=>e.split(/\s+/).filter(Boolean).join(" "),as=e=>[...e].length,os=e=>ns(e).toLowerCase(),rs=e=>{const t=e.trim();return t?/^\d{1,6}$/.test(t)?Number(t):Number.NaN:null},ls=()=>({key:ss(),amount:"",name:"",optional:!1,missing:!1}),ds=(e="")=>({key:ss(),text:e}),hs=()=>({title:"",intro:"",servings:"",time:"",rows:[ls(),ls(),ls()],steps:[ds(),ds()],tags:[]}),cs=e=>({title:e.title??"",intro:e.intro??"",servings:null==e.servings?"":String(e.servings),time:null==e.time?"":String(e.time),rows:(e.ingredients??[]).map(e=>({key:ss(),amount:e.amount_text??"",name:e.name??"",optional:!!e.optional,missing:!!e.missing})),steps:(e.steps??[]).map(e=>ds(e)),tags:[...e.tags??[]]});function ps(e){const t=e.rows.filter(e=>ns(e.name)||ns(e.amount)),i=e.steps.filter(e=>ns(e.text)),s=[];for(const t of e.tags.map(ns).filter(Boolean))s.some(e=>e.toLowerCase()===t.toLowerCase())||s.push(t);const n=e=>{const t=rs(e);return null===t||Number.isNaN(t)?null:t};return{fields:{title:ns(e.title),intro:(a=e.intro,a.replace(/\r\n?/g,"\n").trim()||null),steps:i.map(e=>ns(e.text)),servings:n(e.servings),time:n(e.time),ingredients:t.map(e=>({name:ns(e.name),amount_text:ns(e.amount),optional:e.optional})),tags:s},rowKeys:t.map(e=>e.key),stepKeys:i.map(e=>e.key)};var a}function us(e,t){const i=new Map,{fields:s,rowKeys:n,stepKeys:a}=ps(e),o=e=>!t||t.has(e);s.title?o("title")&&as(s.title)>Ki&&i.set("title",{text:"e_title_long",vars:{max:Ki}}):i.set("title",{text:"e_title_empty"}),o("intro")&&as(s.intro??"")>Wi&&i.set("intro",{text:"e_intro_long",vars:{max:Wi}});const r=rs(e.time);!o("time")||null===r||r>=0&&r<=Ji||i.set("time",{text:"e_time",vars:{max:Ji}});const l=rs(e.servings);if(!o("servings")||null===l||l>=1&&l<=Gi||i.set("servings",{text:"e_servings",vars:{max:Gi}}),o("ingredients")){s.ingredients.length>Yi&&i.set("ingredients",{text:"e_ing_many",vars:{max:Yi}});const e=new Set;s.ingredients.forEach((t,s)=>{const a=n[s];as(t.amount_text)>Qi&&i.set(`amount-${a}`,{text:"e_ing_amount_long",vars:{max:Qi}}),t.name?as(t.name)>Xi?i.set(`name-${a}`,{text:"e_ing_name_long",vars:{max:Xi}}):e.has(os(t.name))&&i.set(`name-${a}`,{text:"e_ing_dup"}):i.set(`name-${a}`,{text:"e_ing_name"}),e.add(os(t.name))})}return o("steps")&&(s.steps.length>Zi&&i.set("steps",{text:"e_steps_many",vars:{max:Zi}}),s.steps.forEach((e,t)=>{as(e)>Vi&&i.set(`step-${a[t]}`,{text:"e_step_long",vars:{max:Vi}})})),o("tags")&&(s.tags.length>es?i.set("tags",{text:"tags_too_many",vars:{max:es}}):s.tags.some(e=>as(e)>ts)&&i.set("tags",{text:"tags_too_long",vars:{max:ts}})),i}const fs=["title","intro","steps","servings","time","ingredients","tags"];function gs(e,t){return e?`eatfresh.form-draft.v1:${e}:${null===t?"neu":String(t)}`:null}const ms=e=>"string"==typeof e,bs=e=>Array.isArray(e)&&e.every(ms),vs=e=>null===e||"number"==typeof e&&Number.isFinite(e);function ks(e){if(!e||"object"!=typeof e)return!1;const t=e;return!!([t.title,t.intro,t.servings,t.time].every(ms)&&bs(t.steps)&&bs(t.tags))&&("boolean"==typeof t.photoNew&&"boolean"==typeof t.photoGone&&(!(void 0!==t.revision&&!ms(t.revision))&&(!(void 0!==t.base&&!function(e){if(!e||"object"!=typeof e)return!1;const t=e;return!(!ms(t.title)||null!==t.intro&&!ms(t.intro)||!bs(t.steps)||!bs(t.tags))&&!(!vs(t.servings)||!vs(t.time))&&Array.isArray(t.ingredients)&&t.ingredients.every(e=>{const t=e;return!!t&&"object"==typeof t&&ms(t.name)&&ms(t.amount_text)&&"boolean"==typeof t.optional})}(t.base))&&(void 0===t.request==(void 0===t.firstSent)&&(!(void 0!==t.request&&!(e=>ms(e)&&/^[A-Za-z0-9_-]{8,64}$/.test(e))(t.request))&&(!(void 0!==t.firstSent&&!ms(t.firstSent))&&(Array.isArray(t.rows)&&t.rows.every(e=>!!e&&"object"==typeof e&&ms(e.amount)&&ms(e.name)))))))))}function ys(){try{return window.sessionStorage??null}catch{return null}}function _s(e,t){if(!e)return!1;try{const i=ys();return!!i&&(i.setItem(e,JSON.stringify(t)),!0)}catch{return!1}}function ws(e){if(e)try{ys()?.removeItem(e)}catch{}}function xs(e,t,i,s,n,a){return{title:e.title,intro:e.intro,servings:e.servings,time:e.time,rows:e.rows.map(e=>({amount:e.amount,name:e.name,optional:e.optional,missing:e.missing})),steps:e.steps.map(e=>e.text),tags:[...e.tags],photoNew:t,photoGone:i,...void 0!==s?{revision:s}:{},...void 0!==n?{base:n}:{},...void 0!==a?{request:a.request,firstSent:a.firstSent}:{}}}function $s(e){return{title:e.title,intro:e.intro,servings:e.servings,time:e.time,rows:e.rows.map(e=>({...ls(),amount:e.amount,name:e.name,optional:!!e.optional,missing:!!e.missing})),steps:e.steps.map(e=>ds(e)),tags:[...e.tags]}}let Ss=null;function zs(e){if(null===e||!Ss||Ss.recipe!==e)return null;const t=Ss.draft;return Ss=null,t}const As=(e,t)=>new Promise(i=>e.toBlob(i,"image/jpeg",t));async function Ts(e){let t;try{t=await async function(e){const t=URL.createObjectURL(e);try{const e=new Image;if(e.decoding="async",e.src=t,await e.decode(),!e.naturalWidth||!e.naturalHeight)throw new Error("empty image");return{source:e,width:e.naturalWidth,height:e.naturalHeight,free:()=>URL.revokeObjectURL(t)}}catch(e){throw URL.revokeObjectURL(t),e}}(e)}catch{try{t=await async function(e){const t=await createImageBitmap(e,{imageOrientation:"from-image"});return{source:t,width:t.width,height:t.height,free:()=>t.close()}}(e)}catch{throw{code:"photo_unreadable"}}}const i=document.createElement("canvas");try{const e=Math.min(1,1600/Math.max(t.width,t.height));i.width=Math.max(1,Math.round(t.width*e)),i.height=Math.max(1,Math.round(t.height*e));const s=i.getContext("2d");if(!s)throw{code:"photo_unreadable"};s.fillStyle="white",s.fillRect(0,0,i.width,i.height),s.imageSmoothingQuality="high",s.drawImage(t.source,0,0,i.width,i.height);for(const e of[.85,.7]){const t=await As(i,e);if(!t)throw{code:"photo_unreadable"};if(t.size<=3145728)return t}throw{code:"photo_too_large"}}finally{t.free(),i.width=0,i.height=0}}const Cs={photo_unreadable:"photo_bad",invalid_format:"photo_bad",photo_too_large:"photo_big",photo_timeout:"photo_slow",upload_expired:"photo_expired",photo_auth:"photo_auth"},Es=(e,t)=>e.toLocaleLowerCase()===t.toLocaleLowerCase(),Rs=()=>"function"==typeof crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),e=>e.toString(16).padStart(2,"0")).join("");let Ms=class extends de{constructor(){super(),this.recipe=null,this.load="loading",this.failure=null,this.draft=hs(),this.faults=new Map,this.photo={kind:"none"},this.photoBusy=!1,this.saving=!1,this.conflict=!1,this.said="",this.keyboard=0,this.offer=null,this.photoAgain=!1,this.loaded=ps(hs()).fields,this.revision="",this.stored=null,this.ownTags=[],this.request=Rs(),this.firstSent=null,this.firstBlob=null,this.free=!1,this.photoSeq=0,this.refit=!0,this.width="",this.faultDue=!1,this.key=null,this.keepTimer=0,this.failToast=0,this.keepNow=()=>{if(window.clearTimeout(this.keepTimer),!this.key||"ready"!==this.load||this.offer||this.free)return;if(!this.dirty)return void ws(this.key);const e="none"===this.photo.kind&&!!this.stored&&null!==this.recipe,t=null!==this.recipe,i=t||null===this.firstSent?void 0:{request:this.request,firstSent:this.firstSent};_s(this.key,xs(this.draft,"new"===this.photo.kind||this.photoAgain,e,t?this.revision:void 0,t?this.loaded:void 0,i))},this.onHidden=()=>{"hidden"===document.visibilityState&&this.keepNow()},this.guard=e=>!(!this.free&&this.dirty)||(this.saving||ti.openSheet({kind:"leave",leave:()=>{this.free=!0,this.forget(),Ft.hold(null),ti.closeSheet(),e()}}),!1),this.onUnload=e=>{!this.free&&this.dirty&&(e.preventDefault(),e.returnValue="")},this.onViewport=()=>{const e=window.visualViewport;if(!e)return;const t=Math.round(window.innerHeight-e.height-e.offsetTop);this.keyboard=t>120&&e.scale<1.02?t:0},new ei(this,Qt,ti)}static{this.styles=[Me,De,Fe,o`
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
        width: min(100%, max(112px, calc(var(--chars, 0) * 1.15ch + 44px)));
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
    `]}connectedCallback(){super.connectedCallback(),Ft.hold(this.guard),window.addEventListener("beforeunload",this.onUnload),window.visualViewport?.addEventListener("resize",this.onViewport),window.visualViewport?.addEventListener("scroll",this.onViewport),window.addEventListener("pagehide",this.keepNow),document.addEventListener("visibilitychange",this.onHidden),this.start()}disconnectedCallback(){super.disconnectedCallback(),this.keepNow(),window.removeEventListener("pagehide",this.keepNow),document.removeEventListener("visibilitychange",this.onHidden),Ft.hold(null),window.removeEventListener("beforeunload",this.onUnload),window.visualViewport?.removeEventListener("resize",this.onViewport),window.visualViewport?.removeEventListener("scroll",this.onViewport),this.photoSeq+=1,this.dropPhoto()}willUpdate(){ti.layout!==this.width&&(this.width=ti.layout,this.refit=!0)}updated(e){if(this.refit){this.refit=!1;for(const e of this.renderRoot.querySelectorAll("textarea"))this.fit(e)}e.has("keyboard")&&this.keyboard>0&&this.keepInSight(),(e.has("draft")||e.has("photo"))&&this.keepSoon(),this.faultDue&&!this.saving&&(this.faultDue=!1,this.showFault())}async start(){if(this.key=gs(Ce.hass?.user?.id,this.recipe),null===this.recipe)return this.request=Rs(),this.firstSent=null,this.firstBlob=null,this.draft=hs(),this.loaded=ps(this.draft).fields,this.offer=null,this.photoAgain=!1,this.load="ready",void this.findDraft();this.load="loading",this.failure=null;const e=await Qt.recipeForm(this.recipe);return this.isConnected?e.ok?void this.take(e.value):(this.failure=e.failure,void(this.load="error")):void 0}take(e){this.dropPhoto(),this.draft=cs(e),this.loaded=ps(this.draft).fields,this.revision=e.revision,this.stored=Ht(e),this.photo=this.stored?{kind:"stored"}:{kind:"none"},this.faults=new Map,this.ownTags=[],this.conflict=!1,this.offer=null,this.photoAgain=!1,this.said="",this.refit=!0,this.load="ready",this.findDraft()}findDraft(){const e=zs(this.recipe);if(e)return this.apply(e,!1),void ti.say(Oe("new_known_edit"));const t=function(e){if(!e)return null;try{const t=ys()?.getItem(e);if(!t)return null;const i=JSON.parse(t);if(ks(i))return i;ys()?.removeItem(e)}catch{}return null}(this.key);if(!t)return;const i=null!==this.recipe&&t.base?t.base:this.loaded;t.photoNew||t.photoGone||JSON.stringify(ps($s(t)).fields)!==JSON.stringify(i)?(this.offer=t,this.updateComplete.then(()=>this.renderRoot.querySelector(".ask p")?.focus({preventScroll:!0}))):ws(this.key)}apply(e,t){this.draft=$s(e),null!==this.recipe&&t&&(e.revision&&(this.revision=e.revision),e.base&&(this.loaded=e.base)),null===this.recipe&&t&&e.request&&e.firstSent&&(this.request=e.request,this.firstSent=e.firstSent,this.firstBlob=null),e.photoGone&&null!==this.recipe&&"none"!==this.photo.kind&&(this.dropPhoto(),this.photo={kind:"none"}),this.photoAgain=e.photoNew,this.faults=new Map,this.offer=null,this.refit=!0}restore(){this.offer&&(this.apply(this.offer,!0),this.said=Oe("draft_restored"),this.focusField("f-title"))}discardKept(){this.offer=null,ws(this.key),this.updateComplete.then(()=>this.renderRoot.querySelector("h1")?.focus())}keepSoon(){window.clearTimeout(this.keepTimer),this.keepTimer=window.setTimeout(this.keepNow,400)}forget(){window.clearTimeout(this.keepTimer),ws(this.key),this.failToast&&ti.toast?.id===this.failToast&&ti.hush(),this.failToast=0}photoChange(){return"new"===this.photo.kind?{token:this.photo.token}:"none"===this.photo.kind&&this.stored&&null!==this.recipe?{remove:!0}:void 0}get dirty(){return"ready"===this.load&&(!!this.photoChange()||JSON.stringify(ps(this.draft).fields)!==JSON.stringify(this.loaded))}get home(){return null===this.recipe?{name:"rezepte"}:{name:"rezept",ref:wt(this.recipe)}}cancel(){Ft.close(this.home)}keepInSight(){this.updateComplete.then(()=>{const e=this.renderRoot.querySelector("input:focus, textarea:focus"),t=this.renderRoot.querySelector(".bar");if(!e||!t)return;const i=e.getBoundingClientRect().bottom+12-t.getBoundingClientRect().top;i>0&&Ce.scrollTo(Ce.scrollY()+i)})}set(e,...t){this.draft={...this.draft,...e},this.clear(...t)}clear(...e){if(!e.some(e=>this.faults.has(e)))return;const t=new Map(this.faults);for(const i of e)t.delete(i);this.faults=t}fit(e){e.style.height="auto",e.style.height=`${e.scrollHeight}px`}focusField(e){this.updateComplete.then(()=>this.renderRoot.querySelector(`#${e}`)?.focus())}setRow(e,t){this.set({rows:this.draft.rows.map(i=>i.key===e?{...i,...t}:i)},`amount-${e}`,`name-${e}`,"ingredients")}addRow(){if(this.draft.rows.length>=Yi)return void(this.faults=new Map(this.faults).set("ingredients",{text:"e_ing_many",vars:{max:Yi}}));const e=ls();this.set({rows:[...this.draft.rows,e]},"ingredients"),this.focusField(`f-amount-${e.key}`)}removeRow(e){const t=this.draft.rows.findIndex(t=>t.key===e);if(t<0)return;const i=this.draft.rows[t],s=this.draft.rows[t+1]??this.draft.rows[t-1];this.set({rows:this.draft.rows.filter(t=>t.key!==e)},`amount-${e}`,`name-${e}`,"ingredients"),this.focusField(s?`x-row-${s.key}`:"add-row"),(ns(i.name)||ns(i.amount))&&ti.say(Oe("ing_removed"),{label:Oe("undo"),run:()=>{if(!this.isConnected||this.draft.rows.some(t=>t.key===e))return;const s=[...this.draft.rows];s.splice(Math.min(t,s.length),0,i),this.set({rows:s}),this.focusField(`f-name-${e}`)}})}rowKey(e,t,i){if("Enter"!==e.key||e.isComposing)return;if(e.preventDefault(),"amount"===i)return void this.focusField(`f-name-${t.key}`);const s=this.draft.rows[this.draft.rows.findIndex(e=>e.key===t.key)+1];s?this.focusField(`f-amount-${s.key}`):this.addRow()}setStep(e,t){this.set({steps:this.draft.steps.map(i=>i.key===e?{...i,text:t}:i)},`step-${e}`,"steps")}addStep(){if(this.draft.steps.length>=Zi)return void(this.faults=new Map(this.faults).set("steps",{text:"e_steps_many",vars:{max:Zi}}));const e=ds();this.set({steps:[...this.draft.steps,e]},"steps"),this.focusField(`f-step-${e.key}`)}removeStep(e){const t=this.draft.steps.findIndex(t=>t.key===e);if(t<0)return;const i=this.draft.steps[t],s=this.draft.steps[t+1]??this.draft.steps[t-1];this.set({steps:this.draft.steps.filter(t=>t.key!==e)},`step-${e}`,"steps"),this.focusField(s?`x-step-${s.key}`:"add-step"),ns(i.text)&&ti.say(Oe("step_removed"),{label:Oe("undo"),run:()=>{if(!this.isConnected||this.draft.steps.some(t=>t.key===e))return;const s=[...this.draft.steps];s.splice(Math.min(t,s.length),0,i),this.refit=!0,this.set({steps:s}),this.focusField(`f-step-${e}`)}})}moveStep(e,t){const i=[...this.draft.steps],s=i.findIndex(t=>t.key===e),n=s+t;if(s<0||n<0||n>=i.length)return;[i[s],i[n]]=[i[n],i[s]],this.set({steps:i}),this.said=Oe("step_moved",{n:n+1});const a=t<0?0===n?"down":"up":n===i.length-1?"up":"down";this.focusField(`${a}-step-${e}`)}stepKey(e,t){if("Enter"!==e.key||e.isComposing)return;e.preventDefault();const i=this.draft.steps[this.draft.steps.findIndex(e=>e.key===t.key)+1];i?this.focusField(`f-step-${i.key}`):this.addStep()}stepPaste(e,t){const i=(e.clipboardData?.getData("text/plain")??"").split(/\r?\n/).map(e=>ns(e.replace(/^\s*(?:\d{1,2}[.):]|[-–•*])\s+/,""))).filter(Boolean);if(i.length<2)return;e.preventDefault();const s=e.target,n=s.value.slice(0,s.selectionStart),a=s.value.slice(s.selectionEnd),o=[...i];o[0]=`${n}${o[0]}`,o[o.length-1]=`${o[o.length-1]}${a}`;const r=this.draft.steps.findIndex(e=>e.key===t.key),l=Zi-(this.draft.steps.length-1),d=o.slice(0,Math.max(1,l)).map((e,i)=>0===i?{...t,text:e}:ds(e)),h=[...this.draft.steps];h.splice(r,1,...d),this.refit=!0,this.set({steps:h},`step-${t.key}`),this.focusField(`f-step-${d[d.length-1].key}`)}toggleTag(e){const t=this.draft.tags,i=t.some(t=>Es(t,e));!i&&t.length>=es?this.faults=new Map(this.faults).set("tags",{text:"tags_too_many",vars:{max:es}}):this.set({tags:i?t.filter(t=>!Es(t,e)):[...t,e]},"tags")}addTag(){const e=this.renderRoot.querySelector("#f-tag");if(!e)return;const t=ns(e.value);if(e.focus(),!t)return;if(as(t)>ts)return void(this.faults=new Map(this.faults).set("tags",{text:"tags_too_long",vars:{max:ts}}));const i=[...Qt.allTags,...this.draft.tags,...this.ownTags].find(e=>Es(e,t))??t;this.ownTags.some(e=>Es(e,i))||(this.ownTags=[...this.ownTags,i]),this.draft.tags.some(e=>Es(e,i))?this.requestUpdate():this.toggleTag(i),this.faults.has("tags")||(e.value="")}dropPhoto(){"new"===this.photo.kind&&URL.revokeObjectURL(this.photo.url)}photoFault(e){this.faults=new Map(this.faults).set("photo",{text:Cs[e]??"photo_failed"})}async onFile(){const e=this.file.files?.[0];if(this.file.value="",!e)return;const t=++this.photoSeq;let i;this.photoBusy=!0,this.clear("photo");try{i=await Ts(e)}catch(e){if(t!==this.photoSeq)return;return this.photoBusy=!1,this.photoFault(e?.code??"photo_unreadable"),void(this.said=Oe(this.faults.get("photo")?.text??"photo_failed"))}const s=await Qt.uploadPhoto(i);if(t===this.photoSeq){if(this.photoBusy=!1,!s.ok)return this.photoFault(s.failure.code),void(this.said=Oe(this.faults.get("photo")?.text??"photo_failed"));this.dropPhoto(),this.photo={kind:"new",url:URL.createObjectURL(i),blob:i,token:s.value.photo_token,at:Date.now()},this.photoAgain=!1,this.focusField("photo-change")}}removePhoto(){this.photoSeq+=1,this.photoBusy=!1,this.dropPhoto(),this.photo={kind:"none"},this.clear("photo"),this.focusField("photo-pick")}async again(){if("new"!==this.photo.kind)return!1;const{blob:e,url:t}=this.photo,i=await Qt.uploadPhoto(e);return i.ok?(this.photo={kind:"new",url:t,blob:e,token:i.value.photo_token,at:Date.now()},!0):(this.photoFault("upload_expired"===i.failure.code?"upload_expired":i.failure.code),!1)}toFault(){this.faultDue=!0,this.requestUpdate()}showFault(){const e=this.renderRoot.querySelector("[data-fault]"),t=[...this.renderRoot.querySelectorAll(".error")].map(e=>e.textContent?.replace(/\s+/g," ").trim()??"");this.said=t.length>1?Oe("e_several",{n:t.length,first:t[0]}):t[0]??"",e&&(e.scrollIntoView({block:"center"}),e.focus({preventScroll:!0}))}changesOf(e){const t=function(e,t){const i={};for(const s of fs)JSON.stringify(e[s])!==JSON.stringify(t[s])&&(i[s]=t[s]);return i}(this.loaded,e.fields);return!t.ingredients&&this.draft.rows.some(e=>e.missing&&ns(e.name))&&(t.ingredients=e.fields.ingredients),t}checkDraft(){if(null===this.recipe)return us(this.draft);const e=Object.keys(this.changesOf(ps(this.draft)));return us(this.draft,new Set(e.filter(e=>fs.includes(e))))}get live(){return this.isConnected&&!this.free}async save(){if(this.live&&!this.saving&&!this.photoBusy&&"ready"===this.load&&!this.offer)if(this.faults=this.checkDraft(),this.faults.size)this.toFault();else{this.said="",this.saving=!0;try{if("new"===this.photo.kind&&Date.now()-this.photo.at>54e4&&!await this.again())return void this.toFault();if(!this.live)return;null===this.recipe?await this.create(ps(this.draft)):await this.change(this.recipe,ps(this.draft))}finally{this.saving=!1}}}refused(e,t){const i=function(e,t){const i=e.where??{},s=void 0!==i.index&&/^\d+$/.test(i.index)?Number(i.index):null,n=null!==s?t.rowKeys[s]:void 0;if("duplicate_ingredient"===e.code)return void 0===n?null:{at:`name-${n}`,fault:{text:"e_ing_dup"}};if("invalid_recipe"!==e.code)return null;switch(i.field){case"title":return{at:"title",fault:t.fields.title?{text:"e_title_long",vars:{max:Ki}}:{text:"e_title_empty"}};case"intro":return{at:"intro",fault:{text:"e_intro_long",vars:{max:Wi}}};case"time":return{at:"time",fault:{text:"e_time",vars:{max:Ji}}};case"servings":return{at:"servings",fault:{text:"e_servings",vars:{max:Gi}}};case"steps":{const e=null!==s?t.stepKeys[s]:void 0;return void 0===e?{at:"steps",fault:{text:"e_steps_many",vars:{max:Zi}}}:{at:`step-${e}`,fault:{text:"e_step_long",vars:{max:Vi}}}}case"ingredients":return void 0===n?{at:"ingredients",fault:{text:"e_ing_many",vars:{max:Yi}}}:{at:`name-${n}`,fault:{text:"e_ing_bad"}};case"tags":return{at:"tags",fault:{text:"tags_too_many",vars:{max:es}}};default:return null}}(e,t);return!!i&&(this.faults=new Map(this.faults).set(i.at,i.fault),this.toFault(),!0)}async change(e,t,i=!1){const s=this.changesOf(t),n=this.photoChange();if(n&&(s.photo=n),!Object.keys(s).length)return this.free=!0,this.forget(),Ft.hold(null),void Ft.close(this.home);const a=await Qt.updateRecipe(e,this.revision,s);if(a.ok&&(this.free=!0,this.forget()),!this.isConnected)return;if(a.ok){const{undo_token:t,photo_missing:i}=a.value;return Ft.hold(null),ti.say(Oe(i?"edit_saved_no_photo":"edit_saved"),t?{label:Oe("undo"),run:async()=>{const i=await Qt.undoUpdate(e,t);i.ok?ti.say(Oe(i.value.photo_missing?"edit_undone_no_photo":"edit_undone")):"undo_expired"===i.failure.code?ti.fail(Oe("undo_expired")):"recipe_changed"===i.failure.code?ti.fail(Oe("undo_changed")):ti.fail(ai("link_undo_failed",i.failure))}}:void 0),void Ft.close(this.home)}const o=a.failure;if("recipe_changed"===o.code)return this.conflict=!0,void this.updateComplete.then(()=>this.renderRoot.querySelector(".ask p")?.focus());if("upload_expired"===o.code)return!i&&await this.again()?this.change(e,t,!0):(this.faults.has("photo")||this.photoFault("upload_expired"),void this.toFault());if(!this.refused(o,t))if("not_found"!==o.code){if("kitchenowl_error"===o.code){const t=await Qt.recipeForm(e);t.ok&&this.isConnected&&this.wrotePart(s,t.value)&&(this.revision=t.value.revision)}this.failToast=ti.fail(ai("edit_failed",o),{label:Oe("retry"),run:()=>this.save()})}else ti.fail(Oe("recipe_gone"))}wrotePart(e,t){const i=ps(cs(t)).fields;let s=!1;for(const t of fs){const n=JSON.stringify(this.loaded[t]),a=JSON.stringify(i[t]);if(a!==n){if(!(t in e)||a!==JSON.stringify(e[t]))return!1;s=!0}}return s}async create(e,t=!1){const i=function(e){const t={title:e.title};return e.intro&&(t.intro=e.intro),e.steps.length&&(t.steps=e.steps),null!==e.servings&&(t.servings=e.servings),null!==e.time&&(t.time=e.time),e.ingredients.length&&(t.ingredients=e.ingredients),e.tags.length&&(t.tags=e.tags),t}(e.fields);"new"===this.photo.kind&&(i.photo={token:this.photo.token});const s=JSON.stringify({...i,photo:void 0}),n="new"===this.photo.kind?this.photo.blob:null;null===this.firstSent&&(this.firstSent=s,this.firstBlob=n,this.keepNow());const a=this.firstSent,o=this.firstBlob,r=await Qt.createRecipe(this.request,i);if(r.ok&&(this.free=!0,this.forget()),r.ok&&!r.value.created&&(s!==a||n!==o)){const e=r.value.kitchenowl_id,t=null!==n&&(n!==o||!!r.value.photo_missing),i=xs(this.draft,t,null===n&&null!==o);return this.isConnected?(Ft.hold(null),Ss={recipe:e,draft:i},void Ft.replace({name:"aendern",id:e},!0)):void _s(gs(Ce.hass?.user?.id,e),i)}if(!this.isConnected)return;if(r.ok){const{kitchenowl_id:e,photo_missing:t}=r.value;Ft.hold(null);const i=t?"new_saved_no_photo":"new_saved";return ti.say(Oe(i),{label:Oe("undo"),run:async()=>{const t=await Qt.setSaved(wt(e),!1);t.ok?ti.say(Oe("link_undone")):ti.fail(ai("link_undo_failed",t.failure))}}),void Ft.replace({name:"rezept",ref:wt(e)},!0)}const l=r.failure;if("upload_expired"===l.code)return!t&&await this.again()?this.create(e,!0):(this.faults.has("photo")||this.photoFault("upload_expired"),void this.toFault());this.refused(l,e)||(this.failToast=ti.fail(ai("edit_failed",l),{label:Oe("retry"),run:()=>this.save()}))}async overwrite(){if(!this.live||this.saving||this.photoBusy||null===this.recipe)return;const e=this.recipe,t=this.checkDraft();if(t.size)return this.faults=t,void this.toFault();this.saving=!0;try{const t=await Qt.recipeForm(e);if(!this.live)return;if(!t.ok)return void ti.fail(Ze(t.failure,"recipe_failed"),{label:Oe("retry"),run:()=>this.overwrite()});this.revision=t.value.revision,this.conflict=!1,await this.change(e,ps(this.draft))}finally{this.saving=!1}}reload(){this.saving||(ws(this.key),this.conflict=!1,this.photoSeq+=1,this.photoBusy=!1,this.start().then(()=>this.renderRoot.querySelector("h1")?.focus()))}fault(e){const t=this.faults.get(e);return t?H`<p class="error" id="e-${e}">${Re("x","s")}<span>${Oe(t.text,t.vars)}</span></p>`:Z}hero(e){const t="tablet"===e?"16 / 9":"4 / 3",i=this.photo,s="new"===i.kind||"stored"===i.kind&&!!this.stored,n="new"===i.kind?H`<div class="pic" style="aspect-ratio: ${t}" role="img" aria-label=${Oe("photo_shown")}><img src=${i.url} alt="" draggable="false" /></div>`:s?H`<div role="img" aria-label=${Oe("photo_shown")}><efa-photo .photo=${this.stored} ratio=${t} sizes=${"desk"===e?"50vw":"100vw"} eager></efa-photo></div>`:Z,a=this.faults.has("photo");return H`<section class="hero ${s?"":"open"}" aria-label=${Oe("photo_label")}>
      ${n}
      <div class="under">
        ${s?H`<div class="pic-acts">
              <button type="button" class="btn secondary small" id="photo-change" ?disabled=${this.photoBusy} ?data-fault=${a} aria-describedby=${a?"e-photo":Z} @click=${()=>this.file.click()}>
                ${Oe("photo_change")}
              </button>
              <button type="button" class="btn quiet small" ?disabled=${this.photoBusy} @click=${()=>this.removePhoto()}>${Oe("photo_remove")}</button>
            </div>`:H`<button type="button" class="slot pick" id="photo-pick" ?disabled=${this.photoBusy} ?data-fault=${a} aria-describedby=${a?"e-photo":Z} @click=${()=>this.file.click()}>
              ${Re("photo")}
              <span class="words"><b>${Oe("photo_add")}</b><span class="meta">${Oe("photo_add_hint")}</span></span>
            </button>`}
        ${this.photoBusy?H`<p class="meta working" role="status">${Oe("photo_busy")}</p>`:Z} ${this.fault("photo")}
        ${this.photoAgain&&"new"!==i.kind&&!this.photoBusy?H`<p class="meta working" id="h-photo-again">${Oe("draft_photo_again")}</p>`:Z}
        <input type="file" accept="image/*" hidden @change=${()=>this.onFile()} />
      </div>
    </section>`}top(){const e=this.draft,t=e=>this.faults.has(e);return H`<div class="part">
      <div class="f">
        <label class="lab" for="f-title">${Oe("f_title")}</label>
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
        <label class="lab" for="f-intro">${Oe("f_intro")}</label>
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
        <p class="meta note" id="h-intro">${Oe("f_intro_hint")}</p>
      </div>
      <div class="f">
        <label class="lab" for="f-time">${Oe("f_time")}</label>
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
    </div>`}ingredients(){const e=this.draft,t=e=>this.faults.has(e),i=e.rows.filter(e=>e.missing).length,s=e.rows.every(e=>!e.name&&!e.amount);return H`<section class="part ing" aria-labelledby="h-ing">
      <h2 class="t2" id="h-ing">${Oe("ingredients")}</h2>
      <div class="f">
        <label class="lab" for="f-servings">${Oe("f_servings")}</label>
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
        <p class="meta note" id="h-servings">${Oe("f_servings_hint")}</p>
      </div>
      ${i?H`<p class="gone-note">${Be("ing_gone",i)}</p>`:Z}
      ${e.rows.length?H`<div class="cols" aria-hidden="true"><span class="lab">${Oe("col_amount")}</span><span class="lab">${Oe("col_name")}</span></div>`:Z}
      <ul class="rows">
        ${Hi(e.rows,e=>e.key,(e,i)=>{const n=i+1,a=t(`amount-${e.key}`),o=t(`name-${e.key}`),r=[o?`e-name-${e.key}`:"",e.missing?`m-${e.key}`:""].filter(Boolean).join(" ");return H`<li class="ing-row ${e.missing?"gone":""}">
              <div class="line">
                <div class="pair ${a||o?"bad":""}">
                  <input
                    id="f-amount-${e.key}"
                    type="text"
                    autocomplete="off"
                    autocapitalize="off"
                    enterkeyhint="next"
                    aria-label=${Oe("ing_amount",{n})}
                    aria-invalid=${a?"true":"false"}
                    aria-describedby=${a?`e-amount-${e.key}`:Z}
                    ?data-fault=${a}
                    placeholder=${s&&0===i?Oe("ing_amount_example"):""}
                    .value=${e.amount}
                    @input=${t=>this.setRow(e.key,{amount:t.target.value})}
                    @keydown=${t=>this.rowKey(t,e,"amount")}
                  />
                  <input
                    id="f-name-${e.key}"
                    type="text"
                    autocomplete="off"
                    enterkeyhint="next"
                    aria-label=${Oe("ing_name",{n})}
                    aria-invalid=${o?"true":"false"}
                    aria-describedby=${r||Z}
                    ?data-fault=${o}
                    placeholder=${s&&0===i?Oe("ing_name_example"):""}
                    .value=${e.name}
                    @input=${t=>this.setRow(e.key,{name:t.target.value})}
                    @keydown=${t=>this.rowKey(t,e,"name")}
                  />
                </div>
                <button type="button" class="icon-btn" id="x-row-${e.key}" aria-label=${ns(e.name)?Oe("ing_remove_named",{name:ns(e.name)}):Oe("ing_remove",{n})} @click=${()=>this.removeRow(e.key)}>
                  ${Re("x")}
                </button>
              </div>
              ${e.missing?H`<p class="label mark" id="m-${e.key}">${Oe("ing_gone_mark")}</p>`:Z} ${this.fault(`amount-${e.key}`)} ${this.fault(`name-${e.key}`)}
            </li>`})}
      </ul>
      <button type="button" class="btn secondary small add" id="add-row" ?data-fault=${t("ingredients")} aria-describedby=${t("ingredients")?"e-ingredients":Z} @click=${()=>this.addRow()}>
        ${Re("plus","s")} ${Oe("ing_add")}
      </button>
      ${this.fault("ingredients")}
    </section>`}steps(){const e=this.draft,t=e=>this.faults.has(e);return H`<section class="part steps" aria-labelledby="h-steps">
      <h2 class="t2" id="h-steps">${Oe("method")}</h2>
      <ol>
        ${Hi(e.steps,e=>e.key,(i,s)=>{const n=s+1,a=t(`step-${i.key}`);return H`<li class="step">
              <div class="step-top">
                <label class="lab" for="f-step-${i.key}">${Oe("step_label",{n})}</label>
                <button type="button" class="icon-btn" id="up-step-${i.key}" aria-label=${Oe("step_up",{n})} ?disabled=${0===s} @click=${()=>this.moveStep(i.key,-1)}>${Re("up")}</button>
                <button type="button" class="icon-btn" id="down-step-${i.key}" aria-label=${Oe("step_down",{n})} ?disabled=${s===e.steps.length-1} @click=${()=>this.moveStep(i.key,1)}>
                  ${Re("down")}
                </button>
                <button type="button" class="icon-btn" id="x-step-${i.key}" aria-label=${Oe("step_remove",{n})} @click=${()=>this.removeStep(i.key)}>${Re("x")}</button>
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
        ${Re("plus","s")} ${Oe("step_add")}
      </button>
      ${this.fault("steps")}
    </section>`}tags(){const e=this.draft.tags,t=Qt.order([...new Set([...Qt.allTags,...e,...this.ownTags])]),i=this.faults.has("tags");return H`<section class="part tags" aria-labelledby="h-tags">
      <h2 class="t2" id="h-tags">${Oe("tags_title")}</h2>
      ${t.length?H`<ul class="ticks">
            ${t.map(t=>{const i=e.some(e=>Es(e,t));return H`<li>
                <button type="button" class="tick ${i?"on":""}" role="checkbox" aria-checked=${i?"true":"false"} @click=${()=>this.toggleTag(t)}>
                  <span class="box">${i?Re("check","s"):Z}</span><span class="name">${t}</span>
                </button>
              </li>`})}
          </ul>`:Qt.tagsSettled?Z:H`${Ri()}
              <div class="skel" style="height: 108px" aria-hidden="true"></div>`}
      <div class="f own">
        <label class="lab" for="f-tag">${Oe("tags_own")}</label>
        <div class="own-row">
          <label class="input ${i?"bad":""}" for="f-tag">
            <input
              id="f-tag"
              type="text"
              placeholder=${Oe("tags_own_placeholder")}
              autocomplete="off"
              enterkeyhint="done"
              aria-invalid=${i?"true":"false"}
              aria-describedby=${i?"e-tags":Z}
              ?data-fault=${i}
              @keydown=${e=>{"Enter"!==e.key||e.isComposing||(e.preventDefault(),this.addTag())}}
              @input=${()=>this.clear("tags")}
            />
          </label>
          <button type="button" class="icon-btn addtag" aria-label=${Oe("tags_add")} @click=${()=>this.addTag()}>${Re("plus")}</button>
        </div>
        ${this.fault("tags")}
      </div>
    </section>`}bar(){return this.offer?H`<div class="bar safe">
        <div class="ask">
          <p role="alert" tabindex="-1">${Oe("draft_ask")}${this.offer.photoNew?H` <span class="aside">${Oe("draft_photo")}</span>`:Z}</p>
          <div>
            <button type="button" class="btn primary" @click=${()=>this.restore()}>${Oe("draft_restore")}</button>
            <button type="button" class="btn secondary" @click=${()=>this.discardKept()}>${Oe("draft_discard")}</button>
          </div>
        </div>
      </div>`:this.conflict?H`<div class="bar safe">
        <div class="ask">
          <p role="alert" tabindex="-1">${Oe("changed_ask")}</p>
          <div>
            <button type="button" class="btn primary" ?disabled=${this.saving||this.photoBusy} @click=${()=>this.overwrite()}>${this.saving?Oe("saving"):Oe("changed_save")}</button>
            <button type="button" class="btn secondary" ?disabled=${this.saving} @click=${()=>this.reload()}>${Oe("changed_reload")}</button>
          </div>
        </div>
      </div>`:H`<div class="bar safe">
      <button type="button" class="btn primary" ?disabled=${this.saving||this.photoBusy||"ready"!==this.load} @click=${()=>this.save()}>${this.saving?Oe("saving"):Oe("save")}</button>
      <button type="button" class="btn secondary" ?disabled=${this.saving} @click=${()=>this.cancel()}>${Oe("cancel")}</button>
    </div>`}body(e){if("error"===this.load){const e="not_found"===this.failure?.code;return H`<div class="gone-page" role="alert">
        <p class="t2">${e?Oe("recipe_gone"):Ze(this.failure,"recipe_failed")}</p>
        ${e?H`<a class="btn primary" href=${Nt({name:"rezepte"})}>${Oe("to_recipes")}</a>`:H`<button type="button" class="btn secondary" @click=${()=>this.start()}>${Oe("retry")}</button>`}
      </div>`}return"ready"!==this.load?H`<div class="skel wait-photo" aria-hidden="true"></div>
        <div class="wait" aria-busy="true">
          ${Ri()}
          <div class="skel short" aria-hidden="true"></div>
          <div class="skel" aria-hidden="true"></div>
          <div class="skel" aria-hidden="true"></div>
        </div>`:H`<form class="form" novalidate aria-label=${Oe("form_label")} ?inert=${this.saving||!!this.offer} @submit=${e=>e.preventDefault()}>
      ${this.hero(e)}
      <div class="top">${this.top()}</div>
      ${this.ingredients()} ${this.steps()} ${this.tags()}
    </form>`}render(){const e=ti.layout;return H`<div class="edit ${e} ${this.keyboard?"typing":""}" style=${this.keyboard?`--kb: ${this.keyboard}px`:""}>
      <article class="sheet ${"error"===this.load?"plain":""}">
        <header class="head"><h1 class="t1" tabindex="-1">${null===this.recipe?Oe("new_title"):Oe("edit_title")}</h1></header>
        ${this.body(e)}
      </article>
      ${this.bar()}
      <span class="sr" role="alert">${this.said}</span>
    </div>`}};e([fe({attribute:!1})],Ms.prototype,"recipe",void 0),e([ge()],Ms.prototype,"load",void 0),e([ge()],Ms.prototype,"failure",void 0),e([ge()],Ms.prototype,"draft",void 0),e([ge()],Ms.prototype,"faults",void 0),e([ge()],Ms.prototype,"photo",void 0),e([ge()],Ms.prototype,"photoBusy",void 0),e([ge()],Ms.prototype,"saving",void 0),e([ge()],Ms.prototype,"conflict",void 0),e([ge()],Ms.prototype,"said",void 0),e([ge()],Ms.prototype,"keyboard",void 0),e([ge()],Ms.prototype,"offer",void 0),e([ge()],Ms.prototype,"photoAgain",void 0),e([me("input[type=file]")],Ms.prototype,"file",void 0),Ms=e([ce("efa-view-edit")],Ms);let Ds=class extends de{constructor(){super(),this.listing=!1,this.asking=!1,this.mending=!1,this.touched=!1,this.synced=!1,new ei(this,Qt,ti)}static{this.styles=[Me,De,Fe,o`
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
    `]}connectedCallback(){super.connectedCallback(),this.open(null!==Ft.restore)}willUpdate(e){const t=e.get("ref");t&&(St(Qt.resolve(t),Qt.resolve(this.ref))?Qt.wantRecipe(this.ref,null,!0):this.open(!1))}open(e){this.touched=!1,this.asking=!1,this.synced=e||"ready"===Qt.planState,Qt.wantRecipe(this.ref,e?null:Qt.plannedServings(this.ref),e)}updated(){if(!this.synced&&"ready"===Qt.planState){this.synced=!0;const e=Qt.plannedServings(this.ref);this.touched||null===e||Qt.wantRecipe(this.ref,e)}const e=Qt.resolve(this.ref);St(e,this.ref)||(ti.moveChecked($t(this.ref),$t(e)),Ft.replace({name:"rezept",ref:e}))}entryForList(e,t){if("own"!==e.kind)return null;for(const i of Qt.plannedOn(e.id)){const s=Qt.entry({id:e.id,date:i});if(s&&!s.onList&&(null===s.servings||s.servings===t))return{id:e.id,date:i}}return null}async putOnList(e,t,i){if(this.listing)return;this.listing=!0;const s=this.entryForList(t,i);try{s?await di([s]):await fi(t,e.scalable?i:null)}finally{this.listing=!1}}async mend(e,t){this.mending||(this.mending=!0,await(t?async function(e){const t=await Qt.forgetMissing(e);t.ok?ti.say(Oe("missing_forgotten")):ti.fail(ai("missing_forget_failed",t.failure))}(e):async function(e){const t=await Qt.restoreMissing(e);t.ok?t.value.left>0?ti.fail(Oe("missing_restored_part")):ti.say(Oe("missing_restored")):ti.fail(ai("missing_restore_failed",t.failure))}(e)),this.mending=!1,this.asking=!1)}back(){return H`<button aria-label=${Oe("back")} @click=${()=>Ft.back({name:"start"})}>${Re("back")}</button>`}placeholder(e,t){if("error"===e.state){const i="not_found"===e.failure?.code;return H`<div class="recipe ${t}">
        <article class="sheet">
          <div class="hero bare"><div class="over">${this.back()}</div></div>
          <div class="gone" role="alert">
            <h1 class="t2">${i?Oe("recipe_gone"):Ze(e.failure,"recipe_failed")}</h1>
            ${i?H`<a class="btn primary" href=${Nt({name:"start"})}>${Oe("to_start")}</a>`:H`<button class="btn secondary" @click=${()=>Qt.wantRecipe(this.ref,Qt.plannedServings(this.ref))}>${Oe("retry")}</button>`}
          </div>
        </article>
      </div>`}return H`<div class="recipe ${t}" aria-busy="true">
      ${Ri()}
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
    </div>`}missing(e,t){return H`<div class="notice" role="status">
      <p>${this.asking?Oe("missing_ask"):Be("missing",e.missing.length)}</p>
      <div>
        ${this.asking?H`<button class="btn secondary small" @click=${()=>this.asking=!1}>${Oe("cancel")}</button>
              <button class="btn quiet small danger" ?disabled=${this.mending} @click=${()=>this.mend(t,!0)}>${Oe("missing_yes")}</button>`:H`<button class="btn secondary small" ?disabled=${this.mending} @click=${()=>this.mend(t,!1)}>${Oe("missing_restore")}</button>
              <button class="btn quiet small" ?disabled=${this.mending} @click=${()=>this.asking=!0}>${Oe("missing_forget")}</button>`}
      </div>
    </div>`}render(){const e=ti.layout,t=Qt.recipe(this.ref),i=t.recipe;if(!i)return this.placeholder(t,e);const s=Qt.resolve(this.ref),n=Qt.isSaved(s),{title:a,sub:o}=vt(i.title),r=Qt.today,l=t.servings,d="own"===s.kind?Qt.plannedOn(s.id):[],h=d.includes(r),c={ref:s,title:i.title,photo:i.photo,servings:i.scalable?l:ht(i.base,Qt.defaultServings)},p=()=>ti.openSheet({kind:"plan",dish:c}),u=Nt({name:"kochen",ref:s}),f=h?H`<a class="btn primary" href=${u}>${Oe("cook_now")}</a>
          <button class="btn secondary" @click=${p}>${Oe("plan")}</button>`:H`<button class="btn primary" @click=${p}>${Oe("plan")}</button>
          <a class="btn secondary" href=${u}>${Oe("cook")}</a>`,g=d.length?d[0]===r||d[0]===Ye(r,1)?ot(d[0],r):at(d[0]):"",m=g?H`<p class="ptab ${h?"now":""}">${Oe("planned_for",{day:g})}</p>`:Z,b=[lt(i.minutes),i.ingredients.length?Be("count_ingredients",i.ingredients.length):"",i.steps.length?Be("count_steps",i.steps.length):""].filter(Boolean),v=_t(i.url),k=v?(y="from_site",_={site:H`<a href=${i.url} target="_blank" rel="noopener noreferrer" aria-label=${Oe("to_source",{site:v})} title=${Oe("to_source",{site:v})}>${v} ${Re("external","s")}</a>`},Ne[qe][y].split(/(\{\w+\})/).map(e=>{const t=/^\{(\w+)\}$/.exec(e);return t&&t[1]in _?_[t[1]]:e})):"own"===s.kind?Oe("from_cookbook"):Qt.sourceName(i.sourceId);var y,_;const w="own"===s.kind?d.find(e=>Qt.entry({id:s.id,date:e})?.onList):void 0,x=i.photo||"desk"===e?"tablet"===e?"16 / 9":"4 / 3":"16 / 6";return H`<div class="recipe ${e} ${g?"tabbed":""}">
      <article class="sheet ${h?"now":""}">
        ${"phone"===e?Z:m}
        <div class="hero ${i.photo?"":"nophoto"}">
          <efa-photo .photo=${i.photo} ratio=${x} sizes=${"desk"===e?"50vw":"100vw"} eager label=${i.title}></efa-photo>
          <div class="over">
            ${this.back()}
            <span class="grow"></span>
            <button aria-pressed=${n?"true":"false"} aria-label=${Oe(n?"heart_off":"heart_on")} @click=${()=>hi(s,i.title)}>${Re("heart",n?"fill":"")}</button>
            ${"own"===s.kind?H`<button aria-label=${Oe("recipe_more")} @click=${()=>ti.openSheet({kind:"recipe",id:s.id,title:i.title})}>${Re("more")}</button>`:Z}
          </div>
          ${"phone"===e?m:Z}
        </div>
        <div class="cols">
          <header class="head">
            <h1 class="title">${a}</h1>
            ${o?H`<p class="sub">${o}</p>`:Z}
            ${b.length?H`<p class="facts">${b.map(e=>H`<span>${e}</span>`)}</p>`:Z}
            ${i.tags.length?H`<p class="label">${i.tags.slice(0,3).join(" · ")}</p>`:Z}
            ${k?H`<p class="src">${k}</p>`:Z}
            ${"desk"===e?H`<div class="inline">${f}</div>`:Z}
          </header>
          <section class="ing">
            <header class="sec-row">
              <h2 class="t2">${Oe("ingredients")}</h2>
              ${i.scalable&&null!==l?H`<efa-stepper
                    .value=${l}
                    .min=${1}
                    .max=${99}
                    unit=${Oe("servings_unit")}
                    @change=${e=>{this.touched=!0,Qt.setRecipeServings(s,e.detail,e=>ti.fail(ai("servings_failed",e)))}}
                  ></efa-stepper>`:null!==l?H`<span class="meta">${Be("for_servings",l)}</span>`:Z}
            </header>
            ${i.scalable&&null!==i.base&&null!==l&&i.base!==l?H`<p class="meta written">${Be("in_recipe",i.base)}</p>`:Z}
            ${i.missing.length&&null!==i.id?this.missing(i,i.id):Z}
            <efa-ingredients .lines=${i.ingredients} of=${$t(s)} ?busy=${t.busy}></efa-ingredients>
            <button class="btn secondary block to-list" ?disabled=${this.listing||t.busy} @click=${()=>this.putOnList(i,s,l)}>${this.listing?Oe("listing"):Oe("to_list")}</button>
            ${w?H`<p class="meta listed">${Re("check","s")}<span>${Oe("on_list_for",{day:oi(w)})}</span></p>`:Z}
          </section>
          ${i.steps.length?H`<section class="steps">
                <h2 class="t2">${Oe("method")}</h2>
                <ol>
                  ${i.steps.map((e,t)=>H`<li><span class="n" aria-hidden="true">${t+1}</span><p>${e}</p></li>`)}
                </ol>
              </section>`:Z}
        </div>
      </article>
      ${"desk"===e?Z:H`<div class="bar safe">${f}</div>`}
    </div>`}};e([fe({attribute:!1})],Ds.prototype,"ref",void 0),e([ge()],Ds.prototype,"listing",void 0),e([ge()],Ds.prototype,"asking",void 0),e([ge()],Ds.prototype,"mending",void 0),Ds=e([ce("efa-view-recipe")],Ds);let Fs=class extends de{constructor(){super(),this.ratio="4 / 3",this.sizes="50vw",this.sub=!1,this.kept=!1,this.where="",new ei(this,Qt)}static{this.styles=[Me,De,Fe,o`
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
    `]}render(){const e=this.dish,t=Qt.resolve(e.ref),i=Qt.isSaved(t),{title:s,sub:n}=vt(e.title),a=Nt({name:"rezept",ref:t}),o=this.where||(i?Oe("cookbook"):Qt.sourceName(e.sourceId)||_t(e.url)),r=lt(e.minutes);return H`<article class="card">
      <div class="media">
        <a href=${a} tabindex="-1" aria-hidden="true"><efa-photo .photo=${e.photo} ratio=${this.ratio} sizes=${this.sizes} label=${e.title}></efa-photo></a>
        ${this.kept?Z:H`<button class="on-photo heart" aria-pressed=${i?"true":"false"} aria-label=${Oe(i?"heart_off_named":"heart_on_named",{title:s})} @click=${()=>hi(t,e.title)}>
              ${Re("heart",i?"fill":"")}
            </button>`}
        <button class="on-photo add" aria-label=${Oe("plan_named",{title:s})} @click=${()=>ti.openSheet({kind:"plan",dish:{ref:t,title:e.title,photo:e.photo,servings:e.servings}})}>${Re("plus")}</button>
      </div>
      <a class="text" href=${a}>
        <h3 class="t3"><efa-clamp .lines=${2} .text=${s}></efa-clamp></h3>
        ${this.sub&&n?H`<p class="subline"><efa-clamp .lines=${1} .text=${n}></efa-clamp></p>`:Z}
        <p class="line">${r?H`<b>${r}</b>`:Z}<efa-clamp class="where" drop .lines=${1} .text=${o}></efa-clamp></p>
      </a>
    </article>`}};e([fe({attribute:!1})],Fs.prototype,"dish",void 0),e([fe()],Fs.prototype,"ratio",void 0),e([fe()],Fs.prototype,"sizes",void 0),e([fe({type:Boolean})],Fs.prototype,"sub",void 0),e([fe({type:Boolean})],Fs.prototype,"kept",void 0),e([fe()],Fs.prototype,"where",void 0),Fs=e([ce("efa-recipe-card")],Fs);const Ns=()=>{const e=Qt.ideasState,t="desk"===ti.layout?4:6,i=Qt.ideas.slice(0,t);let s;return s="ready"===e&&i.length?H`${Qt.ideasFromSites?Z:H`<p class="hint sites">${Oe("ideas_sites_down")}</p>`}
      <div class="row ${Qt.ideasBusy?"busy":""}" aria-busy=${Qt.ideasBusy?"true":"false"}>
        ${i.map(e=>H`<efa-recipe-card .dish=${e} ratio="4 / 3" sizes=${"(min-width: 1100px) 25vw, (min-width: 700px) 34vw, 72vw"} sub></efa-recipe-card>`)}
      </div>`:"ready"===e?H`<p class="hint">${Oe("ideas_empty")}</p>`:"error"===e?H`<div class="quiet" role="alert">
      <p class="hint">${Oe("ideas_failed")}</p>
      <button class="btn secondary small" @click=${()=>Qt.needIdeas()}>${Oe("retry")}</button>
    </div>`:H`${Ri()}
      <div class="row" aria-hidden="true">${Array.from({length:t},()=>H`<div class="skel"></div>`)}</div>`,H`<section>
    <header class="sec-head">
      <h2 class="t2">${Oe("ideas_title")}</h2>
      ${"ready"===e?H`<button class="icon-btn" aria-label=${Oe("ideas_more")} ?disabled=${Qt.ideasBusy} @click=${()=>Qt.otherIdeas()}>${Re("refresh")}</button>`:Z}
    </header>
    ${s}
  </section>`},qs=o`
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
`,Ps="\0hidden",Us={q:"",tab:"entdecken",tag:"",shelf:""};let Ls=null;const Is=e=>({ref:wt(e.id),title:e.name,photo:e.photo,minutes:e.minutes,sourceId:"",url:e.source??"",servings:ht(e.yields,Qt.defaultServings)}),Os=(e,t)=>e.name.localeCompare(t.name);let Bs=class extends de{constructor(){super(),this.q=Us.q,this.tab=Us.tab,this.tag=Us.tag,this.shelf=Us.shelf,this.web=null,this.webFailure=null,this.seq=0,this.timer=0,new ei(this,Qt,ti)}connectedCallback(){super.connectedCallback();const e=this.q.trim();e.length>=3&&Ls?.q===e?this.web=Ls.res:e&&this.search(0)}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.timer),this.seq+=1}updated(){Object.assign(Us,{q:this.q,tab:this.tab,tag:this.tag,shelf:this.shelf});for(const e of this.renderRoot.querySelectorAll("efa-tabs")){const t="tabpanel"===e.nextElementSibling?.getAttribute("role")?e.nextElementSibling:this.renderRoot.querySelector(".panel");e.panel!==t&&(e.panel=t)}}static{this.styles=[Me,De,Fe,qs,o`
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
      .panel > .backrow,
      .panel > .msg,
      .panel > .said {
        margin-top: 20px;
      }
      .desk .panel > section:first-child > .sec-head,
      .desk .panel > .hint,
      .desk .panel > .backrow {
        margin-top: 28px;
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
    `]}onInput(e){this.q=e.target.value,this.tag="",this.search(700)}search(e){this.web=null,this.webFailure=null,window.clearTimeout(this.timer);const t=++this.seq,i=this.q.trim();i.length<3||!Qt.canSearch||(this.timer=window.setTimeout(async()=>{try{const e=await Qt.api.search(i);if(t!==this.seq)return;Qt.noteHits(e.hits??[]),Ls={q:i,res:e},this.web=e}catch(e){t===this.seq&&(this.webFailure=We(e))}},e))}clear(){this.q="",this.search(0),this.updateComplete.then(()=>this.renderRoot.querySelector("#recipe-search")?.focus())}grid(e,t={}){return H`<div class="grid">
      ${e.map((e,i)=>H`<efa-recipe-card .dish=${e} ratio="4 / 3" sizes=${"(min-width: 1100px) 24vw, (min-width: 700px) 31vw, 46vw"} ?kept=${!!t.kept} where=${t.where?.(i)??""}></efa-recipe-card>`)}
    </div>`}ghosts(e,t=!1){return H`${Ri()}
      <div class="grid ${t?"cats":""}" aria-hidden="true">
        ${Array.from({length:e},()=>H`<div class="card ghost"><div class="skel photo"></div><div class="skel"></div><div class="skel short"></div></div>`)}
      </div>`}cookbookState(e,t=!1){const i=Qt.cookbookState;return"error"===i?Ei(Qt.cookbookFailure,"pick_cookbook_failed",()=>Qt.wantCookbook()):"ready"!==i||t&&!Qt.tagsSettled?H`<div aria-busy="true">${this.ghosts(e,t)}</div>`:null}results(e){const t=Qt.find(e),i=new Set(Qt.saved.map(e=>e.source).filter(Boolean));let s;if(Qt.canSearch)if(e.length<3)s=H`<p class="hint">${Oe("web_short")}</p>`;else if(this.webFailure)s=H`<div class="said" role="alert">
        <p class="hint">${Oe("pick_web_failed")}</p>
        <button class="btn secondary small" @click=${()=>this.search(0)}>${Oe("retry")}</button>
      </div>`;else if(this.web){const e=(this.web.hits??[]).filter(e=>!i.has(e.url)),t=ui(this.web.errors??[],e=>Qt.sourceName(e));s=H`${e.length?this.grid(e.map(Gt)):t?Z:H`<p class="hint">${Oe("pick_web_none")}</p>`}
        ${t?H`<p class="meta sites" role="status">${t}</p>`:Z}`}else s=H`<div aria-busy="true" aria-label=${Oe("searching")}>${this.ghosts(2)}</div>`;else s=H`<p class="hint">${Oe("pick_no_sites")}</p>`;const n=this.cookbookState(2);return H`
      <section>
        <header class="sec-head"><h2 class="t2">${Oe("pick_in_cookbook")}</h2></header>
        ${n??(t.length?this.grid(t.map(Is)):H`<p class="hint">${Oe("pick_none")}</p>`)}
      </section>
      <section>
        <header class="sec-head"><h2 class="t2">${Oe("pick_web")}</h2></header>
        ${s}
      </section>
    `}discover(){const e=Qt.shelves(),t=e.map(e=>({tag:e.tag,list:Qt.saved.filter(t=>t.tags.includes(e.tag))})),i=new Set(Qt.ideas.slice(0,"desk"===ti.layout?4:6).flatMap(e=>e.photo?[e.photo.small]:[])),s=function(e,t){const i=e=>e.photo?.small??"",s=e.map(e=>e.list.filter(e=>e.photo&&!t.has(i(e)))),n=new Map,a=(e,t)=>{for(const o of s[e]){const s=i(o);if(t.has(s))continue;t.add(s);const r=n.get(s);if(!r||a(r.cat,t))return n.set(s,{cat:e,recipe:o}),!0}return!1};e.forEach((e,t)=>a(t,new Set));const o=new Map(e.map(e=>[e.tag,null]));for(const{cat:t,recipe:i}of n.values())o.set(e[t].tag,i.photo);return e.forEach((e,t)=>{if(o.get(e.tag))return;const i=s[t][0]??e.list.find(e=>e.photo);i?.photo&&o.set(e.tag,i.photo)}),o}(t,i),n=this.cookbookState("desk"===ti.layout?6:4,!0)??(e.length?H`<div class="grid cats">${e.map(e=>this.tile(e,s.get(e.tag)??null))}</div>`:H`<p class="hint">${Qt.saved.length?Oe("cravings_empty"):Oe("cookbook_empty")}</p>`);return H`
      ${Ns()}
      <section>
        <header class="sec-head"><h2 class="t2">${Oe("cravings")}</h2></header>
        ${n}
      </section>
    `}tile(e,t){return H`<button class="card cat" @click=${()=>this.openTag(e.tag)}>
      <efa-photo .photo=${t} ratio="4 / 3" sizes="(min-width: 1100px) 16vw, (min-width: 700px) 31vw, 46vw" label=${e.tag}></efa-photo>
      <span class="ct"><b class="t3">${e.tag}</b> <span class="meta">${Be("count_recipes",e.count)}</span></span>
    </button>`}openTag(e){this.tag=e,this.updateComplete.then(()=>{const e=this.renderRoot.querySelector(".backrow + .sec-head h2");e&&(e.tabIndex=-1,e.focus({preventScroll:!0}))})}category(){const e=Qt.saved.filter(e=>e.tags.includes(this.tag)).sort(Os);return H`
      <div class="backrow">
        <button class="btn quiet small" @click=${()=>this.tag=""}>${Re("back","s")} ${Oe("all_recipes")}</button>
      </div>
      <header class="sec-head">
        <h2 class="t2">${this.tag}</h2>
        ${e.length?H`<span class="meta">${Be("count_recipes",e.length)}</span>`:Z}
      </header>
      ${this.cookbookState(4)??(e.length?this.grid(e.map(Is),{where:t=>e[t].tags.find(e=>e!==this.tag)??(_t(e[t].source)||Oe("cookbook"))}):H`<p class="hint">${Oe("category_empty")}</p>`)}
    `}cookbook(){const e=this.cookbookState(4);if(e)return e;const t=[...Qt.saved].sort(Os),i=[...Qt.hiddenRecipes].sort(Os);if(!t.length&&!i.length)return H`<p class="hint">${Oe("cookbook_empty")}</p>`;const s=Qt.shelves(t),n=new Set(["",...s.map(e=>e.tag),...i.length?[Ps]:[]]),a=n.has(this.shelf)?this.shelf:"",o=[{value:"",label:Oe("shelf_all"),sub:String(t.length)},...s.map(e=>({value:e.tag,label:e.tag,sub:String(e.count)})),...i.length?[{value:Ps,label:Oe("shelf_hidden"),sub:String(i.length)}]:[]],r=o.find(e=>e.value===a)?.label??"";let l;if(a===Ps)l=H`<p class="hint">${Oe("hidden_hint")}</p>
        ${this.grid(i.map(Is),{where:e=>i[e].tags[0]??(_t(i[e].source)||Oe("cookbook"))})}`;else{const e=a?t.filter(e=>e.tags.includes(a)):t;l=e.length?this.grid(e.map(Is),{kept:!0,where:t=>e[t].tags.find(e=>e!==a)??(_t(e[t].source)||Oe("cookbook"))}):H`<p class="hint">${Oe("pick_cookbook_empty")}</p>`}return H`
      <h2 class="sr">${Be("cookbook_count",a===Ps?i.length:a?s.find(e=>e.tag===a)?.count??0:t.length)}</h2>
      <efa-tabs class="shelf-tabs" scrolling ground label=${Oe("shelves_label")} .options=${o} .value=${a} @change=${e=>this.shelf=e.detail}></efa-tabs>
      <div class="shelf" role="tabpanel" aria-label=${r}>${l}</div>
    `}choose(e){"suche"!==e&&(this.q="",this.search(0),this.tag="",this.tab=e)}render(){const e=this.q.trim(),t="phone"!==ti.layout,i=[...e?[{value:"suche",label:Oe("tab_search")}]:[],{value:"entdecken",label:Oe("tab_discover")},{value:"kochbuch",label:Oe("cookbook")}],s=e?"suche":this.tab,n=H`<label class="input search">
      ${Re("search")}
      <input
        type="search"
        id="recipe-search"
        placeholder=${Oe("recipes_search")}
        aria-label=${Oe("recipes_search_label")}
        enterkeyhint="search"
        autocomplete="off"
        .value=${this.q}
        @input=${this.onInput}
        @keydown=${e=>{"Enter"!==e.key||this.web||this.search(0)}}
      />
      ${this.q?H`<button class="icon-btn" aria-label=${Oe("search_clear")} @click=${this.clear}>${Re("x")}</button>`:Z}
    </label>`,a=e?this.results(e):"kochbuch"===this.tab?this.cookbook():this.tag?this.category():this.discover();return H`<div class="page ${ti.layout} ${ti.navTop?"top":""}">
      <header class="field">
        <div class="field-in">
          <div class="word-row">
            <h1 class="word">${Oe("recipes_word")}</h1>
            ${t?n:Z}
          </div>
          ${t?Z:n}
          <efa-tabs label=${Oe("recipes_view")} .options=${i} .value=${s} @change=${e=>this.choose(e.detail)}>
            <button class="tab open add" aria-label=${Oe("recipe_add")} @click=${()=>ti.openSheet({kind:"link"})}>${Re("plus","s")}<span>${Oe("recipe_add_short")}</span></button>
          </efa-tabs>
        </div>
      </header>
      <div class="body">
        <div class="panel" role="tabpanel" aria-label=${i.find(e=>e.value===s)?.label??""}>${a}</div>
      </div>
    </div>`}};e([ge()],Bs.prototype,"q",void 0),e([ge()],Bs.prototype,"tab",void 0),e([ge()],Bs.prototype,"tag",void 0),e([ge()],Bs.prototype,"shelf",void 0),e([ge()],Bs.prototype,"web",void 0),e([ge()],Bs.prototype,"webFailure",void 0),Bs=e([ce("efa-view-recipes")],Bs);let js=class extends de{constructor(){super(),new ei(this,Qt,ti)}static{this.styles=[Me,De,Fe,qs,o`
      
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

    `]}tab(e,t,i){const s=e.entries[0],n=it(e.date),a=e.date===t,o=a?"on":`${e.date<t?"done":""} ${s?"":e.note?"note":"open"}`,r=H`<b>${st(e.date)}</b>`,l=e=>i?H`<efa-clamp class="tt" drop .lines=${1} .text=${e}></efa-clamp>`:Z;if(s){const{title:e}=vt(s.name);return H`<a class="tab ${o}" href=${s.id>0?Nt({name:"rezept",ref:wt(s.id)}):Z} aria-label=${Oe("day_is",{day:n,what:e})} aria-current=${a?"date":Z}>
        ${r}${l(kt(s.name))}
      </a>`}return e.note?H`<button class="tab ${o}" aria-label=${Oe("day_is",{day:n,what:e.note})} aria-current=${a?"date":Z} @click=${()=>ti.openSheet({kind:"note",date:e.date})}>
        ${r}${l(e.note)}
      </button>`:H`<button class="tab ${o}" aria-label=${Oe("day_free",{day:n})} aria-current=${a?"date":Z} @click=${()=>ti.openSheet({kind:"pick",date:e.date})}>
      ${r}${l(Oe("open_lc"))}
    </button>`}today(e,t){const i=e.date,s=e.entries[0];if(!s)return H`<article class="card red today none">
        <div class="in">
          ${e.note?H`<div>
                  <h2 class="t1">${e.note}</h2>
                  <p class="sub">${Oe("today_note")}</p>
                </div>
                <div class="acts">
                  <button class="btn secondary" @click=${()=>ti.openSheet({kind:"pick",date:i})}>${Oe("pick_anyway")}</button>
                  <button class="btn quiet" @click=${()=>ti.openSheet({kind:"note",date:i})}>${Oe("note_change")}</button>
                </div>`:H`<h2 class="t1">${Oe("today_none")}</h2>
                <button class="btn primary" @click=${()=>ti.openSheet({kind:"pick",date:i})}>${Oe("pick_dish")}</button>`}
        </div>
      </article>`;const n=Qt.cook(s.id),{title:a,sub:o}=vt(s.name),r=[_t(n?.source)||Oe("cookbook"),...(n?.tags??[]).slice(0,2)].join(" · "),l=[lt(n?.minutes),s.servings?dt(s.servings):""].filter(Boolean),d=wt(s.id),h=s.id>0?Nt({name:"rezept",ref:d}):Z;return H`<article class="card red today has">
      <a class="photo" href=${h} tabindex="-1" aria-hidden="true">
        <efa-photo .photo=${s.photo} ratio=${t?"fill":"179 / 113"} sizes=${"desk"===ti.layout?"40vw":t?"54vw":"100vw"} eager label=${s.name}></efa-photo>
      </a>
      <div class="in">
        <a class="txt" href=${h}>
          <h2 class="t1"><efa-clamp .lines=${3} .text=${a}></efa-clamp></h2>
          ${o?H`<p class="sub"><efa-clamp .lines=${2} .text=${o}></efa-clamp></p>`:Z}
          ${l.length?H`<p class="facts">${l.map(e=>H`<span>${e}</span>`)}</p>`:Z}
          <p class="label">${r}</p>
        </a>
        <div class="actions">
          <a class="btn primary" href=${s.id>0?Nt({name:"kochen",ref:d}):Z}>${Oe("cook_now")}</a>
          ${t?H`<a class="btn secondary" href=${h}>${Oe("recipe_view")}</a>`:Z}
        </div>
        ${e.entries.length>1?H`<p class="meta also">${Be("today_more",e.entries.length-1)}</p>`:Z}
      </div>
    </article>`}lead(e,t){const i="phone"!==ti.layout,s=Qt.pending(t),n=Qt.listOpen;return H`<div class="lead">
      ${this.today(Qt.day(e),i)}
      <div class="side">
        ${Qt.upcoming(2).map(e=>{const{title:t}=vt(e.name),i=[lt(Qt.cook(e.id)?.minutes),e.servings?dt(e.servings):""].filter(Boolean).join(" · ");return H`<a class="nx" href=${e.id>0?Nt({name:"rezept",ref:wt(e.id)}):Z}>
            <span class="dtab"><b>${it(e.date)}</b> ${nt(e.date)}</span>
            <span class="card next">
              <span class="nt"><efa-clamp .lines=${2} .text=${t}></efa-clamp></span>
              ${i?H`<span class="meta">${i}</span>`:Z}
            </span>
          </a>`})}
        <section class="card listc">
          <a href=${At}>
            <h2 class="t3">${null===n?Oe("list_plain"):n?Be("list_open",n):Oe("list_empty")} ${Re("right","s")}</h2>
            ${s.length?H`<p class="meta">${Be("list_missing",s.length)}</p>`:Z}
          </a>
          ${s.length?H`<button class="btn secondary small" @click=${()=>di(s)}>${Oe("list_put")}</button>`:Z}
        </section>
      </div>
    </div>`}skeleton(e){return H`<div class="lead" aria-busy="true">
      ${Ri()}
      <div class="card red today ${e?"has":""}" aria-hidden="true">
        <div class="photo"><div class="skel"></div></div>
        <div class="in">
          <div class="skel plate"></div>
          <div class="skel plate short"></div>
          <div class="skel plate button"></div>
        </div>
      </div>
    </div>`}render(){const e=Qt.boardState(),t="ready"===e,i=Qt.today,s=Qt.thisMonday;return H`<div class="page ${ti.layout} ${ti.navTop?"top":""}">
      <header class="field">
        <div class="field-in">
          <div class="word-row">
            <h1 class="word">${Oe("start_word")}</h1>
            ${t?H`<a class="status" href=${Nt({name:"woche"})}>${Oe("start_planned",{n:Qt.plannedDays(s)})} ${Re("right","s")}</a>`:Z}
          </div>
          ${t?H`<nav class="tabs days" aria-label=${Oe("start_week")}>${Qt.week(s).map(e=>this.tab(e,i,"desk"===ti.layout))}</nav>`:H`<div class="tabs days" aria-hidden="true">${"error"===e?Z:Array.from({length:7},()=>H`<span class="tab wait"></span>`)}</div>`}
        </div>
      </header>
      <div class="body">
        ${t?this.lead(i,s):"error"===e?Ei(Qt.planFailure,"start_failed",()=>Qt.retry()):this.skeleton("phone"!==ti.layout)}
        ${"error"===e?Z:Ns()}
      </div>
    </div>`}};js=e([ce("efa-view-start")],js);let Hs=class extends de{constructor(){super(),this.chosen=null,this.drag=null,this.overDate="",this.refocus=!1,new ei(this,Qt,ti)}static{this.styles=[Me,De,Fe,o`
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
    `]}updated(){const e=this.renderRoot.querySelector("efa-tabs"),t=this.renderRoot.querySelector("[role=tabpanel]");if(e&&e.panel!==t&&(e.panel=t),this.refocus){this.refocus=!1;const e=this.renderRoot.querySelector(".state .t3");e&&!this.renderRoot.querySelector(".state .primary, .bar .primary")&&(e.tabIndex=-1,e.focus({preventScroll:!0}))}}get monday(){return this.chosen??Qt.thisMonday}choose(e){this.chosen=e===Qt.thisMonday?null:e,Qt.needWeek(e)}drop(e){const t=this.drag;this.drag=null,this.overDate="";const i=t&&Qt.entry(t);t&&i&&t.date!==e&&li(i,t.date,e)}entry(e,t,i,s){const{title:n}=vt(e.name),a="desk"===ti.layout,o=e.id>0?Nt({name:"rezept",ref:wt(e.id)}):Z,r=lt(Qt.cook(e.id)?.minutes);return H`<article
      class="card entry ${this.drag?.id===e.id&&this.drag.date===t?"dragging":""}"
      draggable=${a&&e.id>0?"true":"false"}
      @dragstart=${i=>{this.drag={id:e.id,date:t},i.dataTransfer?.setData("text/plain",n),i.dataTransfer&&(i.dataTransfer.effectAllowed="move")}}
      @dragend=${()=>{this.drag=null,this.overDate=""}}
    >
      <a class="media" href=${o} tabindex="-1" aria-hidden="true" draggable="false">
        <efa-photo .photo=${e.photo} ratio=${i} sizes=${s} label=${e.name}></efa-photo>
      </a>
      <div class="entry-row">
        <a class="entry-text" href=${o} draggable="false">
          <h3 class="t3"><efa-clamp ?reserve=${"tablet"===ti.layout} .lines=${a?3:2} .text=${n}></efa-clamp></h3>
          <p class="facts">${r?H`<span>${r}</span>`:Z}${e.servings?H`<span>${dt(e.servings)}</span>`:Z}</p>
        </a>
        <button class="icon-btn" aria-label=${Oe("entry_more",{title:n})} ?disabled=${e.id<=0} @click=${()=>ti.openSheet({kind:"entry",id:e.id,date:t})}>${Re("more")}</button>
      </div>
    </article>`}day(e,t){const i="phone"===ti.layout,s=e.date<t,n=e.date===t,a=it(e.date),o=e.entries.length>0||!!e.note,r="desk"===ti.layout,l=i?s?"1 / 1":"16 / 9":r?"4 / 5":"4 / 3",d=i?s?"72px":"100vw":r?"14vw":"31vw",h=r?st(e.date):a,c=()=>ti.openSheet({kind:"pick",date:e.date}),p=()=>ti.openSheet({kind:"note",date:e.date});return H`<section
      class="day ${s?"past":""} ${n?"now":""} ${o?"":"free"} ${e.note&&!e.entries.length?"noted":""} ${this.overDate===e.date?"over":""}"
      aria-label="${a}, ${nt(e.date)}"
      @dragover=${t=>{this.drag&&(t.preventDefault(),this.overDate=e.date)}}
      @drop=${t=>{t.preventDefault(),this.drop(e.date)}}
    >
      <h2 class="dtab">${n?H`<b>${Oe("today")}</b> ${h}`:H`<b>${h}</b>`} ${nt(e.date)}</h2>
      ${e.entries.map(t=>this.entry(t,e.date,l,d))}
      ${e.note?H`<div class="card senf notec ${e.entries.length?"":"alone"}">
            <button class="note-text" aria-label=${Oe("note_edit",{note:e.note})} @click=${p}>${Re("note","s")}<span>${e.note}</span></button>
            ${e.entries.length?Z:i?H`<button class="icon-btn" aria-label=${Oe("dish_for",{day:a})} @click=${c}>${Re("plus")}</button>`:H`<button class="btn quiet small" aria-label=${Oe("dish_for",{day:a})} @click=${c}>${Oe("pick_dish")}</button>`}
          </div>`:Z}
      ${o?Z:H`<div class="slot empty">
            <button class="pick" aria-label=${Oe("dish_for",{day:a})} @click=${c}>${Re("plus")}<span>${Oe("pick_dish")}</span></button>
            <button class="btn quiet small" aria-label=${Oe("note_for",{day:a})} @click=${p}>${Oe("note_word")}</button>
          </div>`}
    </section>`}loose(e){return H`<section class="loose" aria-label=${Oe("loose_title")}>
      <h2 class="dtab"><b>${Oe("loose_title")}</b></h2>
      <ul class="card">
        ${e.map(e=>{const{title:t}=vt(e.name),i=Nt({name:"rezept",ref:wt(e.id)});return H`<li>
            <article class="entry">
              <a class="media" href=${i} tabindex="-1" aria-hidden="true"><efa-photo .photo=${e.photo} ratio="fill" sizes="72px" label=${e.name}></efa-photo></a>
              <div class="loose-row">
                <a class="entry-text" href=${i}><h3 class="t3"><efa-clamp .lines=${2} .text=${t}></efa-clamp></h3></a>
                <div class="loose-acts">
                  <button class="btn quiet small" aria-label=${Oe("loose_day_for",{title:t})} @click=${()=>ti.openSheet({kind:"plan",dish:{ref:wt(e.id),title:e.name,photo:e.photo,servings:e.servings}})}>
                    ${Oe("loose_day")}
                  </button>
                  <button class="icon-btn" aria-label=${Oe("loose_remove",{title:t})} @click=${()=>function(e){const t=Qt.holdRemove(e.id,null);ti.say(Oe("loose_removed"),ii(t.cancel),()=>{t.commit().then(e=>{e.ok||ti.fail(ai("remove_failed",e.failure))})})}(e)}>${Re("trash")}</button>
                </div>
              </div>
            </article>
          </li>`})}
      </ul>
    </section>`}render(){const e=Qt.today,t=Qt.thisMonday,i=Ye(t,-7),s=this.monday,n="ready"===Qt.boardState()||this.monday!==Qt.thisMonday,a=[s<t?s:i,t,Ye(t,7),Ye(t,14)],o=[a[0]===i?Oe("week_last"):Oe("week_from",{date:nt(a[0])}),Oe("week_this"),Oe("week_next"),Oe("week_from",{date:nt(a[3])})],r=Qt.boardState(s),l="ready"===r?Qt.pending(s):[],d=Qt.week(s),h=!l.length&&d.some(t=>t.date>=e&&t.entries.length),c=l.length>0&&!ti.navTop,p=Qt.unscheduled,u=()=>{this.refocus=!0,di(l)},f="ready"===r?H`<div class="card state">
              <div class="txt">
                <p class="t3">${Oe("week_days_planned",{n:Qt.plannedDays(s)})}</p>
                <p class="meta">
                  <span class="num">${rt(s)}</span>
                  ${l.length?H`<span>${Be("week_missing",l.length)}</span>`:Z}
                  ${h?H`<span>${Oe("week_listed")}</span>${Re("check","s")}`:Z}
                </p>
              </div>
              ${s<t?H`<div class="weeknav">
                    <button class="btn quiet small" @click=${()=>this.choose(Ye(s,-7))}>${Re("back","s")} ${Oe("week_before")}</button>
                    ${s<i?H`<button class="btn quiet small" @click=${()=>this.choose(Ye(s,7))}>${Oe("week_after")} ${Re("right","s")}</button>`:Z}
                  </div>`:l.length&&ti.navTop?H`<button class="btn primary" @click=${u}>${Oe("to_list")}</button>`:Z}
            </div>
            <div class="days">${d.map(t=>this.day(t,e))}</div>
            ${p.length?this.loose(p):Z}`:"error"===r?Ei(Qt.weekFailure(s),"week_failed",()=>s===t?Qt.retry():Qt.retryWeek(s)):H`${Ri()}
              <div class="days" aria-hidden="true">${Array.from({length:7},()=>H`<div class="skel"></div>`)}</div>`;return H`<div class="page ${ti.layout} ${ti.navTop?"top":""}" style=${c?"--ef-bar-h: 81px":""}>
      <header class="field">
        <div class="field-in">
          <div class="word-row"><h1 class="word">${Oe("week_word")}</h1></div>
          ${n?H`<efa-tabs
                fit
                label=${Oe("week_choose")}
                .options=${a.map((e,t)=>({value:e,label:o[t],sub:"ready"===Qt.weekState(e)?Oe("week_count",{n:Qt.plannedDays(e)}):""}))}
                .value=${s}
                @change=${e=>this.choose(e.detail)}
              ></efa-tabs>`:H`<div class="tabs wait" aria-hidden="true">${"error"===Qt.boardState()?Z:Array.from({length:4},()=>H`<span class="tab wait"></span>`)}</div>`}
        </div>
      </header>
      <div class="body">
        <div class="panel ${n?"":"bare"}" role="tabpanel" aria-label="${o[a.indexOf(s)]}, ${rt(s)}" aria-busy=${"loading"===r||"idle"===r?"true":"false"}>${f}</div>
      </div>
      ${c?H`<div class="bar"><button class="btn primary block" @click=${u}>${Oe("to_list")}</button></div>`:Z}
    </div>`}};e([ge()],Hs.prototype,"chosen",void 0),e([ge()],Hs.prototype,"drag",void 0),e([ge()],Hs.prototype,"overDate",void 0),Hs=e([ce("efa-view-week")],Hs);const Ks=()=>[{name:"start",label:Oe("nav_start"),icon:"home",href:Nt({name:"start"})},{name:"woche",label:Oe("nav_week"),icon:"calendar",href:Nt({name:"woche"})},{name:"rezepte",label:Oe("nav_recipes"),icon:"cards",href:Nt({name:"rezepte"})},{name:"einkauf",label:Oe("nav_shopping"),icon:"basket",href:At}],Ws=()=>{let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e},Zs=(e,t)=>{for(let i=t;i;i=i.parentNode??(i instanceof ShadowRoot?i.host:null))if(i===e)return!0;return!1};let Vs=class extends de{constructor(){super(),this.hadSheet=!1,this.opener=null,this.page=Ft.epoch,this.onReturn=()=>{"visible"===document.visibilityState?Qt.visit(Ft.route,!0):"hidden"===document.visibilityState&&this.onLeave()},this.onLeave=()=>{Qt.flushPlanServings(),ti.hush()},new ei(this,Qt,ti)}connectedCallback(){super.connectedCallback(),this.offRoute=Ft.subscribe(()=>this.onRoute()),document.addEventListener("visibilitychange",this.onReturn),window.addEventListener("pagehide",this.onLeave),Qt.visit(Ft.route,!0)}disconnectedCallback(){super.disconnectedCallback(),this.offRoute?.(),document.removeEventListener("visibilitychange",this.onReturn),window.removeEventListener("pagehide",this.onLeave),this.onLeave()}onRoute(){const e=Ft.restore;ti.closeSheet(),Qt.visit(Ft.route),this.requestUpdate();const t=Ft.epoch!==this.page;this.page=Ft.epoch,this.updateComplete.then(()=>setTimeout(()=>{Ce.scrollTo(e??0),t&&this.focusView()},0))}async focusView(){const e=Ws();if(e&&e!==document.body&&!Zs(this,e)&&!Zs(e,this))return;const t=this.renderRoot.querySelector("main")?.firstElementChild;await(t?.updateComplete);const i=t?.shadowRoot?.querySelector("h1");i&&(i.tabIndex=-1,i.focus({preventScroll:!0}))}static{this.styles=[Me,De,o`
      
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
    `]}willUpdate(){ti.sheet&&!this.hadSheet&&(this.opener=Ws())}updated(){const e=!!ti.sheet;if(!e&&this.hadSheet){const e=this.opener?.isConnected?this.opener:this.renderRoot.querySelector(".toast button");e?.focus({preventScroll:!0})}this.hadSheet=e}view(e){switch(e.name){case"woche":return H`<efa-view-week></efa-view-week>`;case"rezepte":return H`<efa-view-recipes></efa-view-recipes>`;case"rezept":return H`${Te(Ft.epoch,H`<efa-view-recipe .ref=${e.ref}></efa-view-recipe>`)}`;case"kochen":return H`${Te(Ft.epoch,H`<efa-view-cook .ref=${e.ref}></efa-view-cook>`)}`;case"aendern":return H`${Te(Ft.epoch,H`<efa-view-edit .recipe=${e.id}></efa-view-edit>`)}`;case"neu":return H`${Te(Ft.epoch,H`<efa-view-edit .recipe=${null}></efa-view-edit>`)}`;default:return H`<efa-view-start></efa-view-start>`}}sheet(e){let t,i="",s="",n="";switch(e.kind){case"pick":i=at(e.date),s=Oe("pick_sub"),t=H`<efa-sheet-pick .date=${e.date}></efa-sheet-pick>`;break;case"plan":i=e.move?Oe("move_title"):Oe("plan_title"),s=vt(e.dish.title).title,t=H`<efa-sheet-plan .dish=${e.dish} .from=${e.move??null}></efa-sheet-plan>`;break;case"entry":i=vt(Qt.entry(e)?.name??"").title,s=at(e.date),t=H`<efa-sheet-entry .recipe=${e.id} .date=${e.date}></efa-sheet-entry>`;break;case"note":i=Oe("note_word"),s=at(e.date),n="senf",t=H`<efa-sheet-note .date=${e.date}></efa-sheet-note>`;break;case"ingredients":{const n=Qt.recipe(e.ref).servings;i=Oe("ingredients"),s=null!==n?Be("for_servings",n):"",t=H`<efa-sheet-ingredients .ref=${e.ref}></efa-sheet-ingredients>`;break}case"link":i=Oe("recipe_add"),t=H`<efa-sheet-link></efa-sheet-link>`;break;case"tags":i=Oe("tags_title"),s=vt(e.title).title,t=H`<efa-sheet-tags .recipe=${e.id}></efa-sheet-tags>`;break;case"recipe":i=vt(e.title).title,t=H`<efa-sheet-recipe .recipe=${e.id} heading=${e.title}></efa-sheet-recipe>`;break;case"leave":i=Oe("leave_title"),s=Oe("leave_sub"),t=H`<efa-sheet-leave .leave=${e.leave}></efa-sheet-leave>`}return H`${Te(e.kind,H`<efa-sheet heading=${i} sub=${s} edge=${n} ?wide=${"phone"!==ti.layout} @closed=${()=>ti.closeSheet()}>${t}</efa-sheet>`)}`}toast(e,t,i){const s=ti.sheet?"top: calc(12px + var(--ef-safe-top))":`bottom: calc(var(--ef-nav-h, 0px) + ${t}px${i?"":" + var(--ef-safe-bottom)"})`,n=!!e.more&&!!e.action;return H`<div class="toast ${n?"two":""}" role=${e.alert?"alert":"status"} style=${s}>
      <span>${e.text}</span>
      ${e.more||e.action?H`<div class="acts">
            ${e.more?H`<button @click=${()=>ti.act("more")}>${e.more.label}</button>`:Z}
            ${e.action?H`<button @click=${()=>ti.act()}>${e.action.label}</button>`:Z}
          </div>`:Z}
    </div>`}head(e,t,i){const s=H`<span class="date">${n=Qt.today,tt({weekday:"long",day:"numeric",month:"long"}).format(Je(n))}</span>`;var n;const a=ti.menu?H`<button class="icon-btn" aria-label=${Oe("menu")} @click=${()=>Ce.toggleMenu()}>${Re("menu")}</button>`:Z;return ti.navTop?H`<header class="head top" ?inert=${i}>
        <div class="head-in">
          ${a}
          <a class="brand" href=${Nt({name:"start"})}>${Oe("app_name")}</a>
          <nav aria-label=${Oe("nav_label")}>${Ks().map(e=>H`<a href=${e.href} aria-current=${t===e.name?"page":Z}>${e.label}</a>`)}</nav>
          <span class="grow"></span>
          ${s}
        </div>
      </header>`:e?H`<header class="head" ?inert=${i}>
      <div class="head-in">
        ${a}
        <span class="brand">${Oe("app_name")}</span>
        <span class="grow"></span>
        ${s}
      </div>
    </header>`:H`<div class="band"></div>`}render(){const e=Ft.route,t="start"===e.name||"woche"===e.name||"rezepte"===e.name,i="kochen"===e.name,s=!ti.navTop&&t,n=(e=>"start"===e.name||"woche"===e.name?e.name:"rezepte")(e),a=!!ti.sheet,o="aendern"===e.name||"neu"===e.name,r=ti.navTop||"woche"!==e.name?o||"desk"!==ti.layout&&"rezept"===e.name?100:16:96;return H`<div class="app" style="--ef-nav-h: ${s?"calc(66px + max(12px, var(--ef-safe-bottom)))":"0px"}">
      ${i?Z:this.head(t,n,a)}
      <main ?inert=${a}>${this.view(e)}</main>
      ${s?H`<nav class="tabbar" aria-label=${Oe("nav_label")} ?inert=${a}>
            ${Ks().map(e=>H`<a href=${e.href} aria-current=${n===e.name?"page":Z}>${Re(e.icon)}<span>${e.label}</span></a>`)}
          </nav>`:Z}
      ${ti.sheet?this.sheet(ti.sheet):Z}
      ${ti.toast?Te(ti.toast.id,this.toast(ti.toast,r,s)):Z}
    </div>`}};Vs=e([ce("efa-frame")],Vs);const Gs="eatfresh-app-fonts",Js=[{file:"archivo-latin-ext.woff2",range:"U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF"},{file:"archivo-latin.woff2",range:"U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"}];function Ys(e){if(document.getElementById(Gs))return;let t="";try{t=new URL(e).searchParams.get("v")??""}catch{}const i=document.createElement("style");i.id=Gs,i.textContent=function(e){const t=e?`?v=${encodeURIComponent(e)}`:"",i=Js.map(e=>`@font-face {\n  font-family: "Archivo EF";\n  font-style: normal;\n  font-weight: 400 800;\n  font-stretch: 62% 125%;\n  font-display: swap;\n  src: url("/eatfresh_static/fonts/${e.file}${t}") format("woff2");\n  unicode-range: ${e.range};\n}\n`).join("");return i+'@font-face {\n  font-family: "Archivo EF Fallback Narrow";\n  src: local("HelveticaNeue-CondensedBold"), local("Helvetica Neue Condensed Bold"), local("Arial Narrow Bold"), local("ArialNarrow-Bold"), local("AvenirNextCondensed-Bold"), local("Roboto Condensed Bold"), local("RobotoCondensed-Bold");\n  font-weight: 100 900;\n  font-stretch: 50% 200%;\n  size-adjust: 105%;\n  ascent-override: 83.8%;\n  descent-override: 20%;\n  line-gap-override: 0%;\n}\n@font-face {\n  font-family: "Archivo EF Fallback";\n  src: local("Helvetica Neue"), local("HelveticaNeue"), local("Arial"), local("ArialMT");\n  font-weight: 100 549;\n  font-stretch: 50% 200%;\n  size-adjust: 98%;\n  ascent-override: 89.8%;\n  descent-override: 21.4%;\n  line-gap-override: 0%;\n}\n@font-face {\n  font-family: "Archivo EF Fallback";\n  src: local("Helvetica Neue Bold"), local("HelveticaNeue-Bold"), local("Arial Bold"), local("Arial-BoldMT");\n  font-weight: 550 900;\n  font-stretch: 50% 200%;\n  size-adjust: 96%;\n  ascent-override: 91.7%;\n  descent-override: 21.9%;\n  line-gap-override: 0%;\n}\n'}(t),document.head.appendChild(i)}class Xs extends HTMLElement{constructor(){super(...arguments),this.panel=null,this._hass=null,this._route=null,this._narrow=!1,this.scroller=null}set hass(e){this._hass=e,this.isConnected&&this.follow()}get hass(){return this._hass}set narrow(e){this._narrow=!!e,this.isConnected&&this.follow()}get narrow(){return this._narrow}set route(e){this._route=e,this.isConnected&&(Ce.prefix=this.basePath(),Ft.sync())}get route(){return this._route}connectedCallback(){if(Ys(import.meta.url),!this.scroller){const e=this.attachShadow({mode:"open"}),t=document.createElement("style");t.textContent='\n:host {\n  --ef-linen: #1f4b3f;\n  --ef-linen-2: #2b5e50;\n  --ef-on-linen: #fcfbf7;\n  --ef-on-linen-2: #c5d6cc;\n  --ef-ground: #e7ede3;\n  --ef-ground-2: #d7e0d2;\n  --ef-card: #fcfbf7;\n  --ef-card-2: #eef0e8;\n  --ef-ink: #1b1f23;\n  --ef-ink-2: #56605a;\n  --ef-rule: #c7d3c1;\n  --ef-red: #d0473b;\n  --ef-on-red: #ffffff;\n  --ef-senf: #e3a417;\n  --ef-on-senf: #1b1f23;\n  --ef-primary: #1b1f23;\n  --ef-primary-2: #30373d;\n  --ef-on-primary: #fcfbf7;\n  --ef-danger: #ad3227;\n  --ef-tab: #fcfbf7;\n  --ef-on-tab: #1b1f23;\n  --ef-tab-done: #99aca4;\n  --ef-on-tab-done: #1b1f23;\n  --ef-scrim: rgba(17, 28, 24, 0.5);\n  --ef-shadow-sheet: 0 -10px 36px rgba(17, 28, 24, 0.2);\n  --ef-shadow-pop: 0 2px 6px rgba(17, 28, 24, 0.12), 0 10px 30px rgba(17, 28, 24, 0.22);\n\n  --ef-font: "Archivo EF", Archivo, "Archivo EF Fallback", "Helvetica Neue", Arial, ui-sans-serif, system-ui, sans-serif;\n  --ef-font-narrow: "Archivo EF", Archivo, "Archivo EF Fallback Narrow", "Arial Narrow", "Roboto Condensed", "Archivo EF Fallback", "Helvetica Neue", Arial, sans-serif;\n\n  --ef-max: 1440px;\n  --ef-edge: 4px;\n  --ef-safe-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));\n  --ef-safe-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));\n  --ef-safe-left: var(--safe-area-content-inset-left, var(--safe-area-inset-left, env(safe-area-inset-left, 0px)));\n  --ef-safe-right: var(--safe-area-content-inset-right, var(--safe-area-inset-right, env(safe-area-inset-right, 0px)));\n  --ef-gl: max(16px, var(--ef-safe-left));\n  --ef-gr: max(16px, var(--ef-safe-right));\n\n  color-scheme: light;\n  scrollbar-color: var(--ef-ink-2) transparent;\n}\n:host([data-ha-dark]) {\n  --ef-linen: #235447;\n  --ef-linen-2: #2f6657;\n  --ef-on-linen: #f3f1e8;\n  --ef-on-linen-2: #b9cdc2;\n  --ef-ground: #0f1513;\n  --ef-ground-2: #1c2622;\n  --ef-card: #19231f;\n  --ef-card-2: #25312c;\n  --ef-ink: #f1efe6;\n  --ef-ink-2: #a9b6ad;\n  --ef-rule: #2e3c37;\n  --ef-red: #d0473b;\n  --ef-on-red: #ffffff;\n  --ef-senf: #e3a417;\n  --ef-on-senf: #1b1f23;\n  --ef-primary: #f1efe6;\n  --ef-primary-2: #fbfaf2;\n  --ef-on-primary: #141a18;\n  --ef-danger: #ff9285;\n  --ef-tab: #151d1a;\n  --ef-on-tab: #f1efe6;\n  --ef-tab-done: #6a9182;\n  --ef-on-tab-done: #141a18;\n  --ef-scrim: rgba(0, 0, 0, 0.64);\n  --ef-shadow-sheet: 0 -10px 36px rgba(0, 0, 0, 0.5);\n  --ef-shadow-pop: 0 2px 6px rgba(0, 0, 0, 0.4), 0 10px 30px rgba(0, 0, 0, 0.5);\n  color-scheme: dark;\n}\n@container ef-panel (min-width: 700px) {\n  .ef-scroll {\n    --ef-gl: max(28px, var(--ef-safe-left));\n    --ef-gr: max(28px, var(--ef-safe-right));\n  }\n}\n@container ef-panel (min-width: 1100px) {\n  .ef-scroll {\n    --ef-gl: max(56px, var(--ef-safe-left));\n    --ef-gr: max(56px, var(--ef-safe-right));\n    --ef-edge: 5px;\n  }\n}\n:host {\n  display: block;\n  position: relative;\n  height: 100%;\n  overflow: hidden;\n  contain: layout paint;\n  container: ef-panel / inline-size;\n  background: var(--ef-ground);\n  color: var(--ef-ink);\n  -webkit-tap-highlight-color: transparent;\n}\n.ef-scroll {\n  position: absolute;\n  inset: 0;\n  overflow-x: hidden;\n  overflow-y: auto;\n  overscroll-behavior-y: contain;\n  -webkit-overflow-scrolling: touch;\n  background: var(--ef-ground);\n  color: var(--ef-ink);\n  font-family: var(--ef-font);\n  font-size: 16px;\n  line-height: 1.4;\n  -webkit-font-smoothing: antialiased;\n  -webkit-text-size-adjust: 100%;\n  text-size-adjust: 100%;\n}\n::selection {\n  background: var(--ef-senf);\n  color: var(--ef-on-senf);\n}\nimg { max-width: 100%; }\n[hidden] { display: none !important; }\n',this.scroller=document.createElement("div"),this.scroller.className="ef-scroll",e.append(t,this.scroller),e.addEventListener("click",e=>this.onClick(e))}Ce.host=this,Ce.scroller=this.scroller,Ce.prefix=this.basePath(),ti.followWidth(this),Ft.enter(),this.follow(),this.scroller.firstElementChild||this.mount()}basePath(){return this._route?.prefix?this._route.prefix.replace(/\/+$/,""):this.panel?.url_path?`/${this.panel.url_path}`:"/eatfresh-neu"}follow(){const e=this._hass;if(!e)return;const t=!Ce.hass;Ce.hass=e,this.toggleAttribute("data-ha-dark",!!e.themes?.darkMode),ti.setMenu(this._narrow||"always_hidden"===e.dockedSidebar),function(e){const t=(e??"").trim()||"en",i=/^de(-|_|$)/i.test(t)?"de":"en";let s=/^(de|en)(-|$)/i.test(t)?t:i;try{new Intl.DateTimeFormat(s)}catch{s=i}return(i!==qe||s!==Pe)&&(qe=i,Pe=s,Ue=new Intl.PluralRules(i),!0)}(e.locale?.language??e.language)&&this.scroller?.firstElementChild&&this.mount(),t&&Qt.visit(Ft.route,!0)}mount(){this.scroller?.replaceChildren(document.createElement("efa-frame"))}onClick(e){if(e.defaultPrevented||0!==e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const t=e.composedPath().find(e=>e instanceof HTMLAnchorElement);if(!t||!t.hasAttribute("href")||t.target||t.hasAttribute("download"))return;const i=new URL(t.href,location.href);if(i.origin!==location.origin)return;e.preventDefault();const s=Ce.prefix;if(i.pathname===s||i.pathname.startsWith(`${s}/`))Ft.goPath(i.pathname);else{const e=()=>Ce.leave(`${i.pathname}${i.search}`);Ft.ask(e)&&e()}}}customElements.get("eatfresh-app")||customElements.define("eatfresh-app",Xs);
