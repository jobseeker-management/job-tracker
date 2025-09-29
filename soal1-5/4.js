function duplicate(arr){
    let obj = {}
    let result = []
    for(let i = 0;i < arr.length;i++){
        if(obj[arr[i]] === undefined){
            obj[arr[i]] = 0
        }
        obj[arr[i]]++
    }
    // console.log(obj);
    for(const key in obj){
        // console.log(key,'ini key');
        const value = obj[key]
        if(value > 2){
            result.push(key)
            
        }
        
    }
    return result
}
console.log(duplicate([1,2,3,1,2,4,3,2]));
console.log(duplicate([1,2,3,4,4,5,6,7,1,7,7, 1]));

