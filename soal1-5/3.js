function plus(arr,n){
    const result = []
   for(let i = 0 ; i < arr.length;i++){
    
    for(let j = 0; j < arr.length;j++){
        let target = arr[i] + arr[j]
        if(target === n){
            result.push([arr[i],arr[j]])
        }
    }
   }
    return result
}
console.log(plus([1,2,3,4,5,6,7,8,9],8));
