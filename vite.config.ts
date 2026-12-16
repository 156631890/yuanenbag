import { defineConfig, loadEnv } from 'vite'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// Ship unique filenames once and keep dimensions only when they differ
// from the square fallback. The source JSON is also used by image tooling.
function imageLookup(){
  const load=(name:string)=>JSON.parse(readFileSync(new URL('./src/'+name+'.json',import.meta.url),'utf8'))
  const files:Record<string,string>=load('standardized-product-images')
  const sizes:Record<string,{width:number,height:number}>=load('product-image-sizes')
  const groups:Record<string,string[]>={}
  const exceptions:Record<string,string>={}
  for(const key of new Set([...Object.keys(files),...Object.keys(sizes)])){
    const file=files[key]
    const dim=sizes[key]
    if(file && file!=='standardized/'+key) exceptions[key]=file
    else if(file) (groups.std??=[]).push(key)
    else if(dim && (dim.width!==1200 || dim.height!==1200))
      (groups[dim.width+','+dim.height]??=[]).push(key)
  }
  return {groups,exceptions}
}

export default defineConfig(({ mode, isSsrBuild }) => ({
  plugins: [react()],
  define:{__PRODUCT_IMAGE_INDEX__:JSON.stringify(imageLookup())},
  build: {
    manifest: true,
    ...(!isSsrBuild && {
      rolldownOptions: {
        output: {
          // Dynamic loaders carry chunk URLs. Content hashes identify private assets;
          // readable public route slugs and manifest module keys remain unchanged.
          chunkFileNames: 'assets/[hash].js',
          codeSplitting: {
            groups: [{
              name: 'app-core',
              test: /node_modules[\\/](?:react|react-dom|scheduler)[\\/]|src[\\/](?:App|main)\.tsx$/,
              includeDependenciesRecursively: true,
            }],
          },
        },
      },
    }),
  },
  resolve: {
    alias: { '#purchase-profile': fileURLToPath(new URL(isSsrBuild ? './src/purchase-profile.server.ts' : './src/purchase-profile.client.ts', import.meta.url)), '#page-components': fileURLToPath(new URL(isSsrBuild ? './src/page-components.server.ts' : './src/page-components.ts', import.meta.url)) },
  },
  base: process.env.SITE_BASE_PATH || loadEnv(mode, process.cwd(), 'SITE_').SITE_BASE_PATH || '/',
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
}))
