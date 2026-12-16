declare const __PRODUCT_IMAGE_INDEX__: {
  groups: Record<string,string[]>
  exceptions: Record<string,string>
}
const {groups,exceptions}=__PRODUCT_IMAGE_INDEX__
export const standardized:Record<string,string>={...exceptions}
export const sizes:Record<string,{width:number,height:number}>={}
for(const [key,files] of Object.entries(groups)){
  if(key==='std'){
    for(const file of files) standardized[file]='standardized/'+file
  }else{
    const [width,height]=key.split(',').map(Number)
    const size={width,height}
    for(const file of files) sizes[file]=size
  }
}
