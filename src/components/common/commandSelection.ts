type Result={slug:string}
export function resultPaths(categories:readonly Result[],tools:readonly Result[]){
 return [...categories.map(c=>'/category/'+c.slug),...tools.map(t=>'/tools/'+t.slug)]
}
export function activeSelection(index:number,count:number){
 if(count<=0)return -1
 return Number.isInteger(index)&&index>=0&&index<count?index:0
}
export function moveSelection(index:number,count:number,step:1|-1){
 const active=activeSelection(index,count)
 return active<0?0:(active+step+count)%count
}
export function selectedPath(paths:readonly string[],index:number){
 return paths[activeSelection(index,paths.length)]??null
}
